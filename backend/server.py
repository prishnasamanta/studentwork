from fastapi import FastAPI, APIRouter, HTTPException
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, EmailStr, ConfigDict, field_validator
from typing import List, Optional
import uuid
from datetime import datetime, timezone


ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / ".env")

# MongoDB connection
mongo_url = os.environ["MONGO_URL"]
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ["DB_NAME"]]

# App + router with /api prefix
app = FastAPI(title="Student Management API")
api_router = APIRouter(prefix="/api")


# ----------------- Models -----------------
class StudentBase(BaseModel):
    model_config = ConfigDict(extra="ignore")
    name: str = Field(..., min_length=1, max_length=120)
    email: EmailStr
    grade: float = Field(..., ge=0, le=100)

    @field_validator("name")
    @classmethod
    def name_not_blank(cls, v: str) -> str:
        v = v.strip()
        if not v:
            raise ValueError("name must not be blank")
        return v


class StudentCreate(StudentBase):
    pass


class StudentUpdate(BaseModel):
    model_config = ConfigDict(extra="ignore")
    name: Optional[str] = Field(None, min_length=1, max_length=120)
    email: Optional[EmailStr] = None
    grade: Optional[float] = Field(None, ge=0, le=100)


class Student(StudentBase):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))


class CourseBase(BaseModel):
    model_config = ConfigDict(extra="ignore")
    code: str = Field(..., min_length=1, max_length=20)
    name: str = Field(..., min_length=1, max_length=160)
    credits: int = Field(..., ge=0, le=20)
    instructor: Optional[str] = None


class CourseCreate(CourseBase):
    pass


class Course(CourseBase):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))


class EnrollmentBase(BaseModel):
    model_config = ConfigDict(extra="ignore")
    student_id: str
    course_id: str
    semester: str = Field(..., min_length=1, max_length=40)
    grade: Optional[str] = None  # e.g. "A", "B+", "Pending"


class EnrollmentCreate(EnrollmentBase):
    pass


class Enrollment(EnrollmentBase):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    enrolled_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))


# ----------------- Helpers -----------------
def _serialize_dt(doc: dict) -> dict:
    for k, v in list(doc.items()):
        if isinstance(v, datetime):
            doc[k] = v.isoformat()
    return doc


def _deserialize_dt(doc: dict, fields: List[str]) -> dict:
    for f in fields:
        if f in doc and isinstance(doc[f], str):
            try:
                doc[f] = datetime.fromisoformat(doc[f])
            except Exception:
                pass
    return doc


# ----------------- Routes: root -----------------
@api_router.get("/")
async def root():
    return {"message": "Student Management API", "status": "ok"}


@api_router.get("/stats")
async def stats():
    students_count = await db.students.count_documents({})
    courses_count = await db.courses.count_documents({})
    enrollments_count = await db.enrollments.count_documents({})
    avg_grade = 0.0
    pipeline = [{"$group": {"_id": None, "avg": {"$avg": "$grade"}}}]
    async for d in db.students.aggregate(pipeline):
        avg_grade = round(float(d.get("avg") or 0), 2)
    return {
        "students": students_count,
        "courses": courses_count,
        "enrollments": enrollments_count,
        "avg_grade": avg_grade,
    }


# ----------------- Routes: Students -----------------
@api_router.get("/students", response_model=List[Student])
async def list_students():
    items = await db.students.find({}, {"_id": 0}).to_list(2000)
    for it in items:
        _deserialize_dt(it, ["created_at"])
    return items


@api_router.post("/students", response_model=Student, status_code=201)
async def create_student(payload: StudentCreate):
    existing = await db.students.find_one({"email": payload.email}, {"_id": 0})
    if existing:
        raise HTTPException(status_code=409, detail="Email already exists")
    student = Student(**payload.model_dump())
    doc = _serialize_dt(student.model_dump())
    await db.students.insert_one(doc)
    return student


@api_router.get("/students/{student_id}", response_model=Student)
async def get_student(student_id: str):
    doc = await db.students.find_one({"id": student_id}, {"_id": 0})
    if not doc:
        raise HTTPException(status_code=404, detail="Student not found")
    _deserialize_dt(doc, ["created_at"])
    return doc


@api_router.put("/students/{student_id}", response_model=Student)
async def update_student(student_id: str, payload: StudentUpdate):
    update_data = {k: v for k, v in payload.model_dump().items() if v is not None}
    if not update_data:
        raise HTTPException(status_code=400, detail="No fields to update")
    if "email" in update_data:
        clash = await db.students.find_one(
            {"email": update_data["email"], "id": {"$ne": student_id}}, {"_id": 0}
        )
        if clash:
            raise HTTPException(status_code=409, detail="Email already in use")
    res = await db.students.update_one({"id": student_id}, {"$set": update_data})
    if res.matched_count == 0:
        raise HTTPException(status_code=404, detail="Student not found")
    doc = await db.students.find_one({"id": student_id}, {"_id": 0})
    _deserialize_dt(doc, ["created_at"])
    return doc


@api_router.delete("/students/{student_id}", status_code=204)
async def delete_student(student_id: str):
    res = await db.students.delete_one({"id": student_id})
    if res.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Student not found")
    # cascade enrollments
    await db.enrollments.delete_many({"student_id": student_id})
    return None


# ----------------- Routes: Courses -----------------
@api_router.get("/courses", response_model=List[Course])
async def list_courses():
    items = await db.courses.find({}, {"_id": 0}).to_list(2000)
    for it in items:
        _deserialize_dt(it, ["created_at"])
    return items


@api_router.post("/courses", response_model=Course, status_code=201)
async def create_course(payload: CourseCreate):
    existing = await db.courses.find_one({"code": payload.code}, {"_id": 0})
    if existing:
        raise HTTPException(status_code=409, detail="Course code already exists")
    course = Course(**payload.model_dump())
    doc = _serialize_dt(course.model_dump())
    await db.courses.insert_one(doc)
    return course


@api_router.delete("/courses/{course_id}", status_code=204)
async def delete_course(course_id: str):
    res = await db.courses.delete_one({"id": course_id})
    if res.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Course not found")
    await db.enrollments.delete_many({"course_id": course_id})
    return None


# ----------------- Routes: Enrollments -----------------
@api_router.get("/enrollments")
async def list_enrollments(student_id: Optional[str] = None, course_id: Optional[str] = None):
    q: dict = {}
    if student_id:
        q["student_id"] = student_id
    if course_id:
        q["course_id"] = course_id
    items = await db.enrollments.find(q, {"_id": 0}).to_list(5000)
    for it in items:
        _deserialize_dt(it, ["enrolled_at"])

    # join course info for convenience
    course_ids = list({it["course_id"] for it in items})
    courses = {}
    if course_ids:
        async for c in db.courses.find({"id": {"$in": course_ids}}, {"_id": 0}):
            courses[c["id"]] = c
    student_ids = list({it["student_id"] for it in items})
    students = {}
    if student_ids:
        async for s in db.students.find({"id": {"$in": student_ids}}, {"_id": 0}):
            students[s["id"]] = {"id": s["id"], "name": s["name"], "email": s["email"]}

    enriched = []
    for it in items:
        it["course"] = courses.get(it["course_id"])
        it["student"] = students.get(it["student_id"])
        enriched.append(it)
    return enriched


@api_router.post("/enrollments", response_model=Enrollment, status_code=201)
async def create_enrollment(payload: EnrollmentCreate):
    student = await db.students.find_one({"id": payload.student_id}, {"_id": 0})
    if not student:
        raise HTTPException(status_code=404, detail="Student not found")
    course = await db.courses.find_one({"id": payload.course_id}, {"_id": 0})
    if not course:
        raise HTTPException(status_code=404, detail="Course not found")
    dup = await db.enrollments.find_one(
        {
            "student_id": payload.student_id,
            "course_id": payload.course_id,
            "semester": payload.semester,
        },
        {"_id": 0},
    )
    if dup:
        raise HTTPException(status_code=409, detail="Already enrolled in this course for this semester")
    enrollment = Enrollment(**payload.model_dump())
    doc = _serialize_dt(enrollment.model_dump())
    await db.enrollments.insert_one(doc)
    return enrollment


@api_router.delete("/enrollments/{enrollment_id}", status_code=204)
async def delete_enrollment(enrollment_id: str):
    res = await db.enrollments.delete_one({"id": enrollment_id})
    if res.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Enrollment not found")
    return None


# Wire router and middleware
app.include_router(api_router)
app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get("CORS_ORIGINS", "*").split(","),
    allow_methods=["*"],
    allow_headers=["*"],
)

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s - %(name)s - %(levelname)s - %(message)s",
)
logger = logging.getLogger(__name__)


@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
