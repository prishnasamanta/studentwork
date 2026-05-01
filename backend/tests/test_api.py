"""Backend API tests for Student Management API"""
import os
import uuid
import pytest
import requests

BASE_URL = os.environ.get("REACT_APP_BACKEND_URL")
if not BASE_URL:
    # Fall back to frontend env file
    from pathlib import Path
    env = Path("/app/frontend/.env").read_text()
    for line in env.splitlines():
        if line.startswith("REACT_APP_BACKEND_URL="):
            BASE_URL = line.split("=", 1)[1].strip().strip('"')
BASE_URL = BASE_URL.rstrip("/")
API = f"{BASE_URL}/api"

UNIQUE = uuid.uuid4().hex[:8]


@pytest.fixture(scope="module")
def session():
    s = requests.Session()
    s.headers.update({"Content-Type": "application/json"})
    yield s
    s.close()


# --- Root + stats ---
class TestRoot:
    def test_root_ok(self, session):
        r = session.get(f"{API}/")
        assert r.status_code == 200
        data = r.json()
        assert data.get("status") == "ok"

    def test_stats_shape(self, session):
        r = session.get(f"{API}/stats")
        assert r.status_code == 200
        data = r.json()
        for k in ("students", "courses", "enrollments", "avg_grade"):
            assert k in data


# --- Student CRUD ---
class TestStudents:
    created_id = None

    def test_create_student_valid(self, session):
        payload = {
            "name": "TEST Alice",
            "email": f"TEST_alice_{UNIQUE}@example.com",
            "grade": 92.5,
        }
        r = session.post(f"{API}/students", json=payload)
        assert r.status_code == 201, r.text
        data = r.json()
        assert data["name"] == payload["name"]
        assert data["email"] == payload["email"]
        assert data["grade"] == 92.5
        assert "id" in data
        assert "_id" not in data
        TestStudents.created_id = data["id"]

    def test_create_invalid_email(self, session):
        r = session.post(f"{API}/students", json={
            "name": "TEST Bad", "email": "not-an-email", "grade": 50,
        })
        assert r.status_code == 422

    def test_create_invalid_grade(self, session):
        r = session.post(f"{API}/students", json={
            "name": "TEST Bad", "email": f"TEST_bad_{UNIQUE}@x.com", "grade": 150,
        })
        assert r.status_code == 422

    def test_create_duplicate_email(self, session):
        email = f"TEST_dup_{UNIQUE}@example.com"
        r1 = session.post(f"{API}/students", json={"name": "TEST D", "email": email, "grade": 80})
        assert r1.status_code == 201
        r2 = session.post(f"{API}/students", json={"name": "TEST D2", "email": email, "grade": 70})
        assert r2.status_code == 409

    def test_list_students_no_id_leak(self, session):
        r = session.get(f"{API}/students")
        assert r.status_code == 200
        items = r.json()
        assert isinstance(items, list)
        for s in items:
            assert "_id" not in s
            assert "id" in s

    def test_get_student_by_id(self, session):
        assert TestStudents.created_id
        r = session.get(f"{API}/students/{TestStudents.created_id}")
        assert r.status_code == 200
        assert r.json()["id"] == TestStudents.created_id

    def test_get_unknown_student_404(self, session):
        r = session.get(f"{API}/students/does-not-exist-{UNIQUE}")
        assert r.status_code == 404

    def test_update_student(self, session):
        assert TestStudents.created_id
        r = session.put(
            f"{API}/students/{TestStudents.created_id}",
            json={"grade": 88.0, "name": "TEST Alice Updated"},
        )
        assert r.status_code == 200
        data = r.json()
        assert data["grade"] == 88.0
        assert data["name"] == "TEST Alice Updated"
        # verify persisted
        g = session.get(f"{API}/students/{TestStudents.created_id}").json()
        assert g["grade"] == 88.0

    def test_update_duplicate_email_rejected(self, session):
        email_a = f"TEST_a_{UNIQUE}@x.com"
        email_b = f"TEST_b_{UNIQUE}@x.com"
        a = session.post(f"{API}/students", json={"name": "A", "email": email_a, "grade": 70}).json()
        b = session.post(f"{API}/students", json={"name": "B", "email": email_b, "grade": 70}).json()
        r = session.put(f"{API}/students/{b['id']}", json={"email": email_a})
        assert r.status_code == 409
        # cleanup
        session.delete(f"{API}/students/{a['id']}")
        session.delete(f"{API}/students/{b['id']}")


# --- Courses ---
class TestCourses:
    created_id = None

    def test_create_course(self, session):
        payload = {
            "code": f"TST-{UNIQUE}",
            "name": "TEST Course",
            "credits": 3,
            "instructor": "Prof X",
        }
        r = session.post(f"{API}/courses", json=payload)
        assert r.status_code == 201, r.text
        data = r.json()
        assert data["code"] == payload["code"]
        assert "id" in data
        TestCourses.created_id = data["id"]

    def test_list_courses(self, session):
        r = session.get(f"{API}/courses")
        assert r.status_code == 200
        items = r.json()
        assert isinstance(items, list)
        for c in items:
            assert "_id" not in c

    def test_create_duplicate_course_code(self, session):
        code = f"DUP-{UNIQUE}"
        r1 = session.post(f"{API}/courses", json={"code": code, "name": "X", "credits": 3})
        assert r1.status_code == 201
        r2 = session.post(f"{API}/courses", json={"code": code, "name": "Y", "credits": 3})
        assert r2.status_code == 409


# --- Enrollments ---
class TestEnrollments:
    student_id = None
    course_id = None
    enrollment_id = None

    def test_setup_create_student_course(self, session):
        s = session.post(f"{API}/students", json={
            "name": "TEST Enroll", "email": f"TEST_enroll_{UNIQUE}@x.com", "grade": 75,
        })
        assert s.status_code == 201
        TestEnrollments.student_id = s.json()["id"]

        c = session.post(f"{API}/courses", json={
            "code": f"ENR-{UNIQUE}", "name": "Enrollment Course", "credits": 4,
        })
        assert c.status_code == 201
        TestEnrollments.course_id = c.json()["id"]

    def test_create_enrollment(self, session):
        assert TestEnrollments.student_id and TestEnrollments.course_id
        r = session.post(f"{API}/enrollments", json={
            "student_id": TestEnrollments.student_id,
            "course_id": TestEnrollments.course_id,
            "semester": "Spring 2026",
        })
        assert r.status_code == 201, r.text
        TestEnrollments.enrollment_id = r.json()["id"]

    def test_enrollment_unknown_student(self, session):
        r = session.post(f"{API}/enrollments", json={
            "student_id": "missing-id",
            "course_id": TestEnrollments.course_id,
            "semester": "Spring 2026",
        })
        assert r.status_code == 404

    def test_enrollment_unknown_course(self, session):
        r = session.post(f"{API}/enrollments", json={
            "student_id": TestEnrollments.student_id,
            "course_id": "missing-id",
            "semester": "Spring 2026",
        })
        assert r.status_code == 404

    def test_duplicate_enrollment(self, session):
        r = session.post(f"{API}/enrollments", json={
            "student_id": TestEnrollments.student_id,
            "course_id": TestEnrollments.course_id,
            "semester": "Spring 2026",
        })
        assert r.status_code == 409

    def test_list_enrollments_enriched(self, session):
        r = session.get(f"{API}/enrollments", params={"student_id": TestEnrollments.student_id})
        assert r.status_code == 200
        items = r.json()
        assert len(items) >= 1
        e = items[0]
        assert e.get("course") is not None
        assert e["course"]["id"] == TestEnrollments.course_id
        assert e.get("student") is not None
        assert e["student"]["id"] == TestEnrollments.student_id
        assert "_id" not in e

    def test_delete_student_cascades_enrollments(self, session):
        # delete student and ensure enrollments removed
        r = session.delete(f"{API}/students/{TestEnrollments.student_id}")
        assert r.status_code == 204
        r2 = session.get(f"{API}/enrollments", params={"student_id": TestEnrollments.student_id})
        assert r2.status_code == 200
        assert r2.json() == []
        # cleanup course
        session.delete(f"{API}/courses/{TestEnrollments.course_id}")


# --- Cleanup of any leftover TEST_ data ---
def teardown_module(module):
    s = requests.Session()
    try:
        students = s.get(f"{API}/students").json()
        for st in students:
            if st.get("email", "").startswith("TEST_") or st.get("name", "").startswith("TEST"):
                s.delete(f"{API}/students/{st['id']}")
        courses = s.get(f"{API}/courses").json()
        for c in courses:
            if c.get("code", "").startswith(("TST-", "DUP-", "ENR-")):
                s.delete(f"{API}/courses/{c['id']}")
    except Exception:
        pass
