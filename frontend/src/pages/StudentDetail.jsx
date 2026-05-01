import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, BookOpen, Mail, Plus } from "lucide-react";
import { toast } from "sonner";
import api from "@/lib/api";
import useFetch from "@/hooks/useFetch";
import { Spinner, ErrorState } from "@/components/Spinner";
import { gradeBand } from "@/lib/validation";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";

const bandClasses = {
    success: "bg-emerald-100 text-emerald-800",
    warning: "bg-amber-100 text-amber-800",
    destructive: "bg-rose-100 text-rose-800",
    neutral: "bg-slate-100 text-slate-700",
};

export default function StudentDetail() {
    const { id } = useParams();
    const {
        data: student,
        loading: studentLoading,
        error: studentError,
        refetch: refetchStudent,
    } = useFetch(`/students/${id}`);
    const {
        data: enrollments,
        loading: enrollLoading,
        error: enrollError,
        refetch: refetchEnrollments,
    } = useFetch(`/enrollments`, { params: { student_id: id }, deps: [id] });
    const { data: courses } = useFetch("/courses");

    const [enrollOpen, setEnrollOpen] = useState(false);

    if (studentLoading) {
        return (
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
                <Spinner label="Loading student" />
            </div>
        );
    }

    if (studentError || !student) {
        return (
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
                <ErrorState
                    message={studentError || "Student not found"}
                    onRetry={refetchStudent}
                />
                <div className="mt-6">
                    <Button asChild variant="outline">
                        <Link to="/students">
                            <ArrowLeft size={14} className="mr-1" /> Back to roster
                        </Link>
                    </Button>
                </div>
            </div>
        );
    }

    const band = gradeBand(student.grade);
    const initials = student.name
        .split(" ")
        .map((p) => p[0])
        .slice(0, 2)
        .join("")
        .toUpperCase();

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
            <Link
                to="/students"
                data-testid="back-to-students"
                className="text-sm text-muted-foreground hover:text-primary inline-flex items-center gap-1"
            >
                <ArrowLeft size={14} /> Back to roster
            </Link>

            <div className="mt-6 grid lg:grid-cols-12 gap-8">
                <Card className="lg:col-span-4 p-7">
                    <div className="flex items-center gap-4">
                        <div className="h-16 w-16 grid place-items-center rounded-full bg-primary text-primary-foreground font-display text-2xl">
                            {initials}
                        </div>
                        <div>
                            <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">
                                Student
                            </p>
                            <h1
                                data-testid="student-detail-name"
                                className="font-display text-2xl text-primary tracking-tight"
                            >
                                {student.name}
                            </h1>
                        </div>
                    </div>
                    <dl className="mt-6 space-y-4">
                        <div className="flex items-center gap-3 text-sm">
                            <Mail
                                size={14}
                                className="text-muted-foreground"
                            />
                            <a
                                href={`mailto:${student.email}`}
                                className="hover:underline underline-offset-4"
                                data-testid="student-detail-email"
                            >
                                {student.email}
                            </a>
                        </div>
                        <div>
                            <dt className="text-[10px] font-semibold tracking-[0.18em] uppercase text-muted-foreground">
                                Current grade
                            </dt>
                            <dd className="mt-1 flex items-center gap-3">
                                <span className="font-display text-3xl text-primary">
                                    {Number(student.grade).toFixed(1)}
                                </span>
                                <Badge
                                    className={`${bandClasses[band.tone]} border-transparent rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider`}
                                >
                                    {band.label}
                                </Badge>
                            </dd>
                        </div>
                        <div>
                            <dt className="text-[10px] font-semibold tracking-[0.18em] uppercase text-muted-foreground">
                                Student ID
                            </dt>
                            <dd className="mt-1 font-mono text-xs text-muted-foreground">
                                {student.id}
                            </dd>
                        </div>
                    </dl>
                </Card>

                <div className="lg:col-span-8">
                    <div className="flex items-baseline justify-between">
                        <h2 className="font-display text-2xl tracking-tight">
                            Enrollment record
                        </h2>
                        <EnrollDialog
                            open={enrollOpen}
                            onOpenChange={setEnrollOpen}
                            studentId={id}
                            courses={courses || []}
                            onCreated={() => {
                                refetchEnrollments();
                            }}
                            existing={enrollments || []}
                        />
                    </div>

                    <Card className="mt-4 overflow-hidden">
                        {enrollLoading ? (
                            <Spinner label="Loading enrollments" />
                        ) : enrollError ? (
                            <div className="p-5">
                                <ErrorState
                                    message={enrollError}
                                    onRetry={refetchEnrollments}
                                />
                            </div>
                        ) : (enrollments || []).length === 0 ? (
                            <div
                                data-testid="enrollments-empty"
                                className="p-10 text-center"
                            >
                                <div className="mx-auto h-12 w-12 grid place-items-center rounded-full bg-secondary text-primary mb-4">
                                    <BookOpen size={20} />
                                </div>
                                <h3 className="font-display text-lg">
                                    No enrollments yet
                                </h3>
                                <p className="text-sm text-muted-foreground mt-1">
                                    Enroll {student.name.split(" ")[0]} in a
                                    course to begin a transcript.
                                </p>
                            </div>
                        ) : (
                            <div className="overflow-x-auto">
                                <table
                                    className="w-full text-sm"
                                    data-testid="enrollments-table"
                                >
                                    <thead>
                                        <tr className="bg-secondary/60 text-muted-foreground">
                                            <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-[0.14em]">
                                                Course
                                            </th>
                                            <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-[0.14em]">
                                                Credits
                                            </th>
                                            <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-[0.14em]">
                                                Semester
                                            </th>
                                            <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-[0.14em]">
                                                Grade
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {(enrollments || []).map((e) => (
                                            <tr
                                                key={e.id}
                                                className="border-b border-border/60 last:border-b-0"
                                            >
                                                <td className="px-5 py-3">
                                                    <p className="font-medium text-primary">
                                                        {e.course?.name || "—"}
                                                    </p>
                                                    <p className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground mt-0.5">
                                                        {e.course?.code}
                                                    </p>
                                                </td>
                                                <td className="px-5 py-3 text-muted-foreground">
                                                    {e.course?.credits ?? "—"}
                                                </td>
                                                <td className="px-5 py-3 text-muted-foreground">
                                                    {e.semester}
                                                </td>
                                                <td className="px-5 py-3">
                                                    <span className="font-display text-base">
                                                        {e.grade || "—"}
                                                    </span>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </Card>
                </div>
            </div>
        </div>
    );
}

function EnrollDialog({
    open,
    onOpenChange,
    studentId,
    courses,
    onCreated,
    existing,
}) {
    const [courseId, setCourseId] = useState("");
    const [semester, setSemester] = useState("Spring 2026");
    const [grade, setGrade] = useState("");
    const [submitting, setSubmitting] = useState(false);

    const submit = async (e) => {
        e.preventDefault();
        if (!courseId) {
            toast.error("Select a course");
            return;
        }
        try {
            setSubmitting(true);
            await api.post("/enrollments", {
                student_id: studentId,
                course_id: courseId,
                semester: semester.trim(),
                grade: grade.trim() || null,
            });
            toast.success("Enrolled");
            setCourseId("");
            setGrade("");
            onOpenChange(false);
            onCreated();
        } catch (err) {
            toast.error(
                err.response?.data?.detail ||
                    err.message ||
                    "Failed to enroll",
            );
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogTrigger asChild>
                <Button
                    size="sm"
                    variant="outline"
                    className="rounded-full"
                    data-testid="enroll-button"
                    disabled={courses.length === 0}
                >
                    <Plus size={14} className="mr-1" /> Enroll
                </Button>
            </DialogTrigger>
            <DialogContent data-testid="enroll-dialog">
                <DialogHeader>
                    <DialogTitle className="font-display text-2xl">
                        Add enrollment
                    </DialogTitle>
                    <DialogDescription>
                        Choose a course and semester. Grade can be entered later.
                    </DialogDescription>
                </DialogHeader>
                <form onSubmit={submit} className="space-y-4" noValidate>
                    <div>
                        <Label>Course</Label>
                        <Select
                            value={courseId}
                            onValueChange={setCourseId}
                        >
                            <SelectTrigger data-testid="enroll-course-select">
                                <SelectValue placeholder="Select a course" />
                            </SelectTrigger>
                            <SelectContent>
                                {courses.map((c) => (
                                    <SelectItem key={c.id} value={c.id}>
                                        {c.code} — {c.name}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <Label htmlFor="sem">Semester</Label>
                            <Input
                                id="sem"
                                data-testid="enroll-semester-input"
                                value={semester}
                                onChange={(e) => setSemester(e.target.value)}
                            />
                        </div>
                        <div>
                            <Label htmlFor="lg">Letter grade</Label>
                            <Input
                                id="lg"
                                data-testid="enroll-grade-input"
                                value={grade}
                                onChange={(e) => setGrade(e.target.value)}
                                placeholder="A, B+, Pending…"
                            />
                        </div>
                    </div>
                    <DialogFooter>
                        <Button
                            type="button"
                            variant="ghost"
                            onClick={() => onOpenChange(false)}
                        >
                            Cancel
                        </Button>
                        <Button
                            type="submit"
                            disabled={submitting}
                            data-testid="enroll-submit"
                        >
                            {submitting ? "Saving…" : "Enroll"}
                        </Button>
                    </DialogFooter>
                </form>
                {existing.length > 0 && (
                    <p className="text-xs text-muted-foreground">
                        Currently enrolled in {existing.length} course
                        {existing.length === 1 ? "" : "s"}.
                    </p>
                )}
            </DialogContent>
        </Dialog>
    );
}
