import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
    ArrowDown,
    ArrowUp,
    ArrowUpDown,
    Check,
    Pencil,
    Plus,
    Search,
    Trash2,
    X,
} from "lucide-react";
import { toast } from "sonner";
import api from "@/lib/api";
import useFetch from "@/hooks/useFetch";
import { Spinner, ErrorState } from "@/components/Spinner";
import { gradeBand, validateStudent } from "@/lib/validation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";

const sortIcon = (active, dir) => {
    if (!active) return <ArrowUpDown size={14} className="opacity-40" />;
    return dir === "asc" ? <ArrowUp size={14} /> : <ArrowDown size={14} />;
};

const bandClasses = {
    success: "bg-emerald-100 text-emerald-800",
    warning: "bg-amber-100 text-amber-800",
    destructive: "bg-rose-100 text-rose-800",
    neutral: "bg-slate-100 text-slate-700",
};

export default function StudentsPage() {
    const { data, loading, error, refetch } = useFetch("/students");
    const students = data || [];

    const [query, setQuery] = useState("");
    const [sortKey, setSortKey] = useState("name");
    const [sortDir, setSortDir] = useState("asc");

    const [addOpen, setAddOpen] = useState(false);
    const [submitting, setSubmitting] = useState(false);

    const [editingId, setEditingId] = useState(null);
    const [editValues, setEditValues] = useState({});
    const [editErrors, setEditErrors] = useState({});
    const [deleteTarget, setDeleteTarget] = useState(null);

    const toggleSort = (key) => {
        if (sortKey === key) {
            setSortDir((d) => (d === "asc" ? "desc" : "asc"));
        } else {
            setSortKey(key);
            setSortDir("asc");
        }
    };

    const visible = useMemo(() => {
        const q = query.trim().toLowerCase();
        const filtered = q
            ? students.filter(
                  (s) =>
                      s.name?.toLowerCase().includes(q) ||
                      s.email?.toLowerCase().includes(q),
              )
            : students;
        const sorted = [...filtered].sort((a, b) => {
            const av = a[sortKey];
            const bv = b[sortKey];
            if (typeof av === "number" && typeof bv === "number") {
                return sortDir === "asc" ? av - bv : bv - av;
            }
            return sortDir === "asc"
                ? String(av).localeCompare(String(bv))
                : String(bv).localeCompare(String(av));
        });
        return sorted;
    }, [students, query, sortKey, sortDir]);

    const startEdit = (s) => {
        setEditingId(s.id);
        setEditValues({ name: s.name, email: s.email, grade: s.grade });
        setEditErrors({});
    };

    const cancelEdit = () => {
        setEditingId(null);
        setEditValues({});
        setEditErrors({});
    };

    const saveEdit = async (id) => {
        const errors = validateStudent(editValues);
        if (Object.keys(errors).length) {
            setEditErrors(errors);
            return;
        }
        try {
            await api.put(`/students/${id}`, {
                ...editValues,
                grade: Number(editValues.grade),
            });
            toast.success("Student updated");
            cancelEdit();
            refetch();
        } catch (err) {
            const msg =
                err.response?.data?.detail || err.message || "Update failed";
            toast.error(msg);
        }
    };

    const confirmDelete = async () => {
        if (!deleteTarget) return;
        try {
            await api.delete(`/students/${deleteTarget.id}`);
            toast.success(`Removed ${deleteTarget.name}`);
            setDeleteTarget(null);
            refetch();
        } catch (err) {
            const msg =
                err.response?.data?.detail || err.message || "Delete failed";
            toast.error(msg);
        }
    };

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
            <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                    <p className="text-xs font-semibold tracking-[0.2em] uppercase text-muted-foreground">
                        Roster
                    </p>
                    <h1
                        data-testid="students-page-title"
                        className="font-display text-3xl md:text-4xl tracking-tight text-primary mt-1"
                    >
                        Student Directory
                    </h1>
                    <p className="text-muted-foreground mt-1 text-sm">
                        Search, sort, and manage every enrolled student.
                    </p>
                </div>

                <AddStudentDialog
                    open={addOpen}
                    onOpenChange={setAddOpen}
                    submitting={submitting}
                    setSubmitting={setSubmitting}
                    onCreated={refetch}
                />
            </div>

            <div className="mt-8 rounded-lg border border-border bg-card shadow-sm overflow-hidden">
                <div className="flex items-center gap-3 px-5 py-4 border-b border-border/70">
                    <div className="relative flex-1 max-w-md">
                        <Search
                            size={16}
                            className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
                        />
                        <Input
                            data-testid="student-search-input"
                            placeholder="Search by name or email…"
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                            className="pl-9 h-10"
                        />
                    </div>
                    <span
                        data-testid="student-count"
                        className="text-xs text-muted-foreground tracking-wide"
                    >
                        {visible.length} of {students.length} shown
                    </span>
                </div>

                {loading ? (
                    <Spinner label="Loading students" />
                ) : error ? (
                    <div className="p-5">
                        <ErrorState message={error} onRetry={refetch} />
                    </div>
                ) : visible.length === 0 ? (
                    <EmptyState
                        hasStudents={students.length > 0}
                        onAdd={() => setAddOpen(true)}
                    />
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead>
                                <tr className="bg-secondary/60 text-muted-foreground">
                                    <Th
                                        label="Name"
                                        active={sortKey === "name"}
                                        dir={sortDir}
                                        onClick={() => toggleSort("name")}
                                        testId="sort-name"
                                    />
                                    <Th
                                        label="Email"
                                        active={sortKey === "email"}
                                        dir={sortDir}
                                        onClick={() => toggleSort("email")}
                                        testId="sort-email"
                                    />
                                    <Th
                                        label="Grade"
                                        active={sortKey === "grade"}
                                        dir={sortDir}
                                        onClick={() => toggleSort("grade")}
                                        testId="sort-grade"
                                    />
                                    <th className="px-5 py-3 text-right text-xs font-semibold uppercase tracking-[0.14em]">
                                        Actions
                                    </th>
                                </tr>
                            </thead>
                            <tbody>
                                {visible.map((s) => {
                                    const isEditing = editingId === s.id;
                                    const band = gradeBand(s.grade);
                                    return (
                                        <tr
                                            key={s.id}
                                            data-testid={`student-row-${s.id}`}
                                            className="border-b border-border/60 last:border-b-0 hover:bg-muted/40 transition-colors"
                                        >
                                            <td className="px-5 py-3 align-top">
                                                {isEditing ? (
                                                    <div>
                                                        <Input
                                                            data-testid={`edit-name-${s.id}`}
                                                            value={editValues.name}
                                                            onChange={(e) =>
                                                                setEditValues(
                                                                    (v) => ({
                                                                        ...v,
                                                                        name: e
                                                                            .target
                                                                            .value,
                                                                    }),
                                                                )
                                                            }
                                                            className="h-9"
                                                        />
                                                        {editErrors.name && (
                                                            <p className="text-destructive text-xs mt-1">
                                                                {editErrors.name}
                                                            </p>
                                                        )}
                                                    </div>
                                                ) : (
                                                    <Link
                                                        to={`/students/${s.id}`}
                                                        data-testid={`student-link-${s.id}`}
                                                        className="font-medium text-primary hover:underline underline-offset-4"
                                                    >
                                                        {s.name}
                                                    </Link>
                                                )}
                                            </td>
                                            <td className="px-5 py-3 align-top text-muted-foreground">
                                                {isEditing ? (
                                                    <div>
                                                        <Input
                                                            data-testid={`edit-email-${s.id}`}
                                                            value={editValues.email}
                                                            onChange={(e) =>
                                                                setEditValues(
                                                                    (v) => ({
                                                                        ...v,
                                                                        email: e
                                                                            .target
                                                                            .value,
                                                                    }),
                                                                )
                                                            }
                                                            className="h-9"
                                                        />
                                                        {editErrors.email && (
                                                            <p className="text-destructive text-xs mt-1">
                                                                {editErrors.email}
                                                            </p>
                                                        )}
                                                    </div>
                                                ) : (
                                                    s.email
                                                )}
                                            </td>
                                            <td className="px-5 py-3 align-top">
                                                {isEditing ? (
                                                    <div>
                                                        <Input
                                                            data-testid={`edit-grade-${s.id}`}
                                                            type="number"
                                                            min={0}
                                                            max={100}
                                                            value={editValues.grade}
                                                            onChange={(e) =>
                                                                setEditValues(
                                                                    (v) => ({
                                                                        ...v,
                                                                        grade: e
                                                                            .target
                                                                            .value,
                                                                    }),
                                                                )
                                                            }
                                                            className="h-9 w-24"
                                                        />
                                                        {editErrors.grade && (
                                                            <p className="text-destructive text-xs mt-1">
                                                                {editErrors.grade}
                                                            </p>
                                                        )}
                                                    </div>
                                                ) : (
                                                    <div className="flex items-center gap-2">
                                                        <span className="font-display text-base">
                                                            {Number(
                                                                s.grade,
                                                            ).toFixed(1)}
                                                        </span>
                                                        <Badge
                                                            variant="outline"
                                                            className={`${bandClasses[band.tone]} border-transparent rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider`}
                                                        >
                                                            {band.label}
                                                        </Badge>
                                                    </div>
                                                )}
                                            </td>
                                            <td className="px-5 py-3 align-top text-right">
                                                {isEditing ? (
                                                    <div className="inline-flex gap-2">
                                                        <Button
                                                            data-testid={`save-${s.id}`}
                                                            size="sm"
                                                            onClick={() =>
                                                                saveEdit(s.id)
                                                            }
                                                        >
                                                            <Check
                                                                size={14}
                                                                className="mr-1"
                                                            />
                                                            Save
                                                        </Button>
                                                        <Button
                                                            data-testid={`cancel-${s.id}`}
                                                            size="sm"
                                                            variant="ghost"
                                                            onClick={cancelEdit}
                                                        >
                                                            <X size={14} />
                                                        </Button>
                                                    </div>
                                                ) : (
                                                    <div className="inline-flex gap-1">
                                                        <Button
                                                            data-testid={`edit-${s.id}`}
                                                            size="sm"
                                                            variant="ghost"
                                                            onClick={() =>
                                                                startEdit(s)
                                                            }
                                                        >
                                                            <Pencil
                                                                size={14}
                                                                className="mr-1"
                                                            />
                                                            Edit
                                                        </Button>
                                                        <Button
                                                            data-testid={`delete-${s.id}`}
                                                            size="sm"
                                                            variant="ghost"
                                                            className="text-destructive hover:text-destructive hover:bg-destructive/10"
                                                            onClick={() =>
                                                                setDeleteTarget(
                                                                    s,
                                                                )
                                                            }
                                                        >
                                                            <Trash2
                                                                size={14}
                                                                className="mr-1"
                                                            />
                                                            Delete
                                                        </Button>
                                                    </div>
                                                )}
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            <AlertDialog
                open={!!deleteTarget}
                onOpenChange={(o) => !o && setDeleteTarget(null)}
            >
                <AlertDialogContent data-testid="delete-confirm-dialog">
                    <AlertDialogHeader>
                        <AlertDialogTitle>
                            Remove {deleteTarget?.name}?
                        </AlertDialogTitle>
                        <AlertDialogDescription>
                            This will permanently delete the student record and
                            all related enrollments. This action cannot be
                            undone.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel data-testid="delete-cancel">
                            Cancel
                        </AlertDialogCancel>
                        <AlertDialogAction
                            data-testid="delete-confirm"
                            onClick={confirmDelete}
                            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                        >
                            Yes, delete
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </div>
    );
}

const Th = ({ label, active, dir, onClick, testId }) => (
    <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-[0.14em]">
        <button
            data-testid={testId}
            onClick={onClick}
            className="inline-flex items-center gap-1.5 hover:text-primary transition-colors"
        >
            {label}
            {sortIcon(active, dir)}
        </button>
    </th>
);

const EmptyState = ({ hasStudents, onAdd }) => (
    <div
        data-testid="students-empty"
        className="px-6 py-16 text-center flex flex-col items-center"
    >
        <div className="h-12 w-12 grid place-items-center rounded-full bg-secondary text-primary mb-4">
            <Search size={20} />
        </div>
        <h3 className="font-display text-xl">
            {hasStudents ? "No matches" : "No students yet"}
        </h3>
        <p className="text-sm text-muted-foreground mt-1 max-w-sm">
            {hasStudents
                ? "Try a different name or email."
                : "Add your first student to begin tracking grades and enrollments."}
        </p>
        {!hasStudents && (
            <Button
                data-testid="empty-add-student"
                onClick={onAdd}
                className="mt-5 rounded-full"
            >
                <Plus size={16} className="mr-1" /> Add student
            </Button>
        )}
    </div>
);

function AddStudentDialog({
    open,
    onOpenChange,
    submitting,
    setSubmitting,
    onCreated,
}) {
    const [values, setValues] = useState({ name: "", email: "", grade: "" });
    const [errors, setErrors] = useState({});

    const reset = () => {
        setValues({ name: "", email: "", grade: "" });
        setErrors({});
    };

    const submit = async (e) => {
        e.preventDefault();
        const errs = validateStudent(values);
        setErrors(errs);
        if (Object.keys(errs).length) return;
        try {
            setSubmitting(true);
            await api.post("/students", {
                name: values.name.trim(),
                email: values.email.trim(),
                grade: Number(values.grade),
            });
            toast.success("Student added");
            reset();
            onOpenChange(false);
            onCreated();
        } catch (err) {
            const msg =
                err.response?.data?.detail ||
                err.message ||
                "Failed to create student";
            toast.error(msg);
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <Dialog
            open={open}
            onOpenChange={(v) => {
                if (!v) reset();
                onOpenChange(v);
            }}
        >
            <DialogTrigger asChild>
                <Button
                    data-testid="add-student-button"
                    size="lg"
                    className="rounded-full px-5"
                >
                    <Plus size={16} className="mr-1.5" />
                    Add student
                </Button>
            </DialogTrigger>
            <DialogContent data-testid="add-student-dialog">
                <DialogHeader>
                    <DialogTitle className="font-display text-2xl">
                        Add a new student
                    </DialogTitle>
                    <DialogDescription>
                        Enter the student's information. All fields are
                        required.
                    </DialogDescription>
                </DialogHeader>
                <form
                    onSubmit={submit}
                    className="space-y-4"
                    data-testid="add-student-form"
                    noValidate
                >
                    <div>
                        <Label htmlFor="name">Full name</Label>
                        <Input
                            id="name"
                            data-testid="add-name-input"
                            value={values.name}
                            onChange={(e) =>
                                setValues((v) => ({
                                    ...v,
                                    name: e.target.value,
                                }))
                            }
                            placeholder="e.g. Maya Patel"
                        />
                        {errors.name && (
                            <p
                                data-testid="add-name-error"
                                className="text-destructive text-xs mt-1"
                            >
                                {errors.name}
                            </p>
                        )}
                    </div>
                    <div>
                        <Label htmlFor="email">Email</Label>
                        <Input
                            id="email"
                            data-testid="add-email-input"
                            type="email"
                            value={values.email}
                            onChange={(e) =>
                                setValues((v) => ({
                                    ...v,
                                    email: e.target.value,
                                }))
                            }
                            placeholder="maya.patel@scholaris.edu"
                        />
                        {errors.email && (
                            <p
                                data-testid="add-email-error"
                                className="text-destructive text-xs mt-1"
                            >
                                {errors.email}
                            </p>
                        )}
                    </div>
                    <div>
                        <Label htmlFor="grade">Grade (0–100)</Label>
                        <Input
                            id="grade"
                            data-testid="add-grade-input"
                            type="number"
                            min={0}
                            max={100}
                            step="0.1"
                            value={values.grade}
                            onChange={(e) =>
                                setValues((v) => ({
                                    ...v,
                                    grade: e.target.value,
                                }))
                            }
                            placeholder="e.g. 86"
                        />
                        {errors.grade && (
                            <p
                                data-testid="add-grade-error"
                                className="text-destructive text-xs mt-1"
                            >
                                {errors.grade}
                            </p>
                        )}
                    </div>
                    <DialogFooter>
                        <Button
                            type="button"
                            variant="ghost"
                            onClick={() => onOpenChange(false)}
                            data-testid="add-cancel-button"
                        >
                            Cancel
                        </Button>
                        <Button
                            type="submit"
                            disabled={submitting}
                            data-testid="add-submit-button"
                        >
                            {submitting ? "Saving…" : "Save student"}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
