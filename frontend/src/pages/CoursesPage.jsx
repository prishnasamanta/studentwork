import { useState } from "react";
import { Plus, BookOpenText } from "lucide-react";
import { toast } from "sonner";
import api from "@/lib/api";
import useFetch from "@/hooks/useFetch";
import { Spinner, ErrorState } from "@/components/Spinner";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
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

export default function CoursesPage() {
    const { data, loading, error, refetch } = useFetch("/courses");
    const courses = data || [];
    const [open, setOpen] = useState(false);

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
            <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                    <p className="text-xs font-semibold tracking-[0.2em] uppercase text-muted-foreground">
                        Catalogue
                    </p>
                    <h1
                        data-testid="courses-page-title"
                        className="font-display text-3xl md:text-4xl tracking-tight text-primary mt-1"
                    >
                        Courses
                    </h1>
                    <p className="text-muted-foreground mt-1 text-sm">
                        Every course on offer this term.
                    </p>
                </div>
                <AddCourseDialog
                    open={open}
                    onOpenChange={setOpen}
                    onCreated={refetch}
                />
            </div>

            <div className="mt-8">
                {loading ? (
                    <Spinner label="Loading courses" />
                ) : error ? (
                    <ErrorState message={error} onRetry={refetch} />
                ) : courses.length === 0 ? (
                    <Card
                        data-testid="courses-empty"
                        className="p-10 text-center"
                    >
                        <div className="mx-auto h-12 w-12 grid place-items-center rounded-full bg-secondary text-primary mb-4">
                            <BookOpenText size={20} />
                        </div>
                        <h3 className="font-display text-xl">
                            No courses listed
                        </h3>
                        <p className="text-sm text-muted-foreground mt-1">
                            Create your first course to start enrolling students.
                        </p>
                        <Button
                            onClick={() => setOpen(true)}
                            className="mt-5 rounded-full"
                            data-testid="empty-add-course"
                        >
                            <Plus size={16} className="mr-1" /> Add course
                        </Button>
                    </Card>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {courses.map((c) => (
                            <Card
                                key={c.id}
                                data-testid={`course-card-${c.id}`}
                                className="p-6 group hover:shadow-md transition-shadow"
                            >
                                <div className="flex items-start justify-between">
                                    <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-accent">
                                        {c.code}
                                    </span>
                                    <span className="text-xs text-muted-foreground">
                                        {c.credits} credits
                                    </span>
                                </div>
                                <h3 className="mt-3 font-display text-xl tracking-tight text-primary">
                                    {c.name}
                                </h3>
                                {c.instructor && (
                                    <p className="mt-2 text-sm text-muted-foreground italic font-serif-academic">
                                        {c.instructor}
                                    </p>
                                )}
                                <div className="mt-5 pt-5 border-t border-border/70 flex items-center justify-between text-xs text-muted-foreground">
                                    <span>Catalogue ID</span>
                                    <code className="text-[10px] font-mono">
                                        {c.id.slice(0, 8)}
                                    </code>
                                </div>
                            </Card>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}

function AddCourseDialog({ open, onOpenChange, onCreated }) {
    const [v, setV] = useState({
        code: "",
        name: "",
        credits: 3,
        instructor: "",
    });
    const [errs, setErrs] = useState({});
    const [submitting, setSubmitting] = useState(false);

    const submit = async (e) => {
        e.preventDefault();
        const e2 = {};
        if (!v.code.trim()) e2.code = "Course code is required.";
        if (!v.name.trim()) e2.name = "Course name is required.";
        if (Number.isNaN(Number(v.credits)) || v.credits < 0 || v.credits > 20)
            e2.credits = "Credits must be 0–20.";
        setErrs(e2);
        if (Object.keys(e2).length) return;
        try {
            setSubmitting(true);
            await api.post("/courses", {
                code: v.code.trim().toUpperCase(),
                name: v.name.trim(),
                credits: Number(v.credits),
                instructor: v.instructor.trim() || null,
            });
            toast.success("Course added");
            setV({ code: "", name: "", credits: 3, instructor: "" });
            onOpenChange(false);
            onCreated();
        } catch (err) {
            toast.error(
                err.response?.data?.detail ||
                    err.message ||
                    "Failed to create course",
            );
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogTrigger asChild>
                <Button
                    data-testid="add-course-button"
                    size="lg"
                    className="rounded-full px-5"
                >
                    <Plus size={16} className="mr-1.5" /> Add course
                </Button>
            </DialogTrigger>
            <DialogContent data-testid="add-course-dialog">
                <DialogHeader>
                    <DialogTitle className="font-display text-2xl">
                        Add a course
                    </DialogTitle>
                    <DialogDescription>
                        New courses appear in the catalogue immediately.
                    </DialogDescription>
                </DialogHeader>
                <form onSubmit={submit} className="space-y-4" noValidate>
                    <div>
                        <Label htmlFor="ccode">Code</Label>
                        <Input
                            id="ccode"
                            data-testid="course-code-input"
                            value={v.code}
                            onChange={(e) =>
                                setV((s) => ({ ...s, code: e.target.value }))
                            }
                            placeholder="e.g. CS-201"
                        />
                        {errs.code && (
                            <p className="text-destructive text-xs mt-1">
                                {errs.code}
                            </p>
                        )}
                    </div>
                    <div>
                        <Label htmlFor="cname">Title</Label>
                        <Input
                            id="cname"
                            data-testid="course-name-input"
                            value={v.name}
                            onChange={(e) =>
                                setV((s) => ({ ...s, name: e.target.value }))
                            }
                            placeholder="Introduction to Algorithms"
                        />
                        {errs.name && (
                            <p className="text-destructive text-xs mt-1">
                                {errs.name}
                            </p>
                        )}
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <Label htmlFor="ccr">Credits</Label>
                            <Input
                                id="ccr"
                                data-testid="course-credits-input"
                                type="number"
                                min={0}
                                max={20}
                                value={v.credits}
                                onChange={(e) =>
                                    setV((s) => ({
                                        ...s,
                                        credits: e.target.value,
                                    }))
                                }
                            />
                            {errs.credits && (
                                <p className="text-destructive text-xs mt-1">
                                    {errs.credits}
                                </p>
                            )}
                        </div>
                        <div>
                            <Label htmlFor="cins">Instructor</Label>
                            <Input
                                id="cins"
                                data-testid="course-instructor-input"
                                value={v.instructor}
                                onChange={(e) =>
                                    setV((s) => ({
                                        ...s,
                                        instructor: e.target.value,
                                    }))
                                }
                                placeholder="Optional"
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
                            data-testid="course-submit-button"
                        >
                            {submitting ? "Saving…" : "Save course"}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
