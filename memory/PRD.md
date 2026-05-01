# Scholaris — Student Management Dashboard

## Original Problem Statement
Build a student management web app with three task groups:

**Task 1 — Student Dashboard (35 pts):** StudentDashboard table (Name, Email, Grade, Actions); real-time search by name/email; per-column sort toggle (asc/desc); loading spinners + error messages; reusable `useFetch` hook.

**Task 2 — CRUD Forms (35 pts):** AddStudentForm with controlled inputs; client-side validation (non-empty name, valid email, grade 0–100, inline errors); inline row edit with PUT; Delete with confirmation dialog; auto-refresh after mutations.

**Task 3 — Multi-Page Routing & Layout (30 pts):** React Router routes (`/`, `/students`, `/courses`, `/students/:id`); persistent navbar with active-link highlight; Student Detail shows `/enrollments`; 404 page; consistent styling.

User choices: connect to backend API, no seeded data, **clean academic/education theme**, no auth.

## Architecture
- **Backend:** FastAPI + Motor (MongoDB). Routes prefixed `/api`. Models: Student, Course, Enrollment. UUID ids; `_id` excluded from all responses; ISO datetimes.
- **Frontend:** React 19 + react-router 7 + Shadcn UI + Tailwind. Axios via `REACT_APP_BACKEND_URL`. Custom `useFetch` hook for all API calls.
- **Design:** Oxford Blue + Bone White + Crimson accent. Cabinet Grotesk (display) + IBM Plex Sans (body) + IBM Plex Serif (italic accents). Per `/app/design_guidelines.json`.

## Implemented (May 2026)
- [x] Backend CRUD: students, courses, enrollments + `/api/stats`
- [x] Cascade delete (deleting student removes enrollments)
- [x] Email uniqueness, grade 0–100, duplicate enrollment 409
- [x] `useFetch` hook (data/loading/error/refetch)
- [x] Persistent `<Navbar />` with NavLink active state
- [x] Home with hero + 4 stat cards
- [x] Students page: search, sort (name/email/grade), Add dialog, inline edit, AlertDialog delete, auto-refetch
- [x] Courses page: card grid + Add dialog
- [x] Student Detail: profile sidebar + enrollments table + Enroll dialog
- [x] 404 page with imagery
- [x] data-testid on every interactive element
- [x] Tested: 21/21 backend pytest, 21/22 Playwright

## Personas
- **Registrar / Admin:** primary user. Wants quick search, fast CRUD, clear errors.
- **Faculty (read-mostly):** browses students and enrollments.

## Backlog (P0 → P2)
- **P1** Pagination/virtualization for large rosters
- **P1** Bulk import (CSV) for students/courses
- **P1** GPA computation per student from enrollments
- **P2** Filter by grade band (Honors/At risk) on roster
- **P2** Course detail page with roster
- **P2** Auth + role-based access (admin vs faculty)
- **P2** Export CSV / printable transcript

## Key Files
- Backend: `/app/backend/server.py`, tests `/app/backend/tests/test_api.py`
- Frontend hook: `/app/frontend/src/hooks/useFetch.js`
- Pages: `/app/frontend/src/pages/{Home,StudentsPage,CoursesPage,StudentDetail,NotFound}.jsx`
- Layout/Nav: `/app/frontend/src/components/{Layout,Navbar,Spinner}.jsx`
- Validation: `/app/frontend/src/lib/validation.js`
