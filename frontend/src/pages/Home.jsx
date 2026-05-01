import { Link } from "react-router-dom";
import {
    ArrowUpRight,
    BookOpenText,
    GraduationCap,
    NotebookPen,
    Sparkles,
    Users,
} from "lucide-react";
import useFetch from "@/hooks/useFetch";
import { Spinner, ErrorState } from "@/components/Spinner";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

const StatCard = ({ icon: Icon, label, value, accent, testId }) => (
    <Card
        data-testid={testId}
        className="relative overflow-hidden border-border bg-card p-6 shadow-sm hover:shadow-md transition-shadow"
    >
        <div className="flex items-start justify-between">
            <div>
                <p className="text-xs font-semibold tracking-[0.18em] uppercase text-muted-foreground">
                    {label}
                </p>
                <p className="font-display text-4xl mt-2 tracking-tight text-primary">
                    {value}
                </p>
            </div>
            <div
                className={`grid place-items-center h-10 w-10 rounded-md ${accent}`}
            >
                <Icon size={18} />
            </div>
        </div>
    </Card>
);

export default function Home() {
    const { data: stats, loading, error, refetch } = useFetch("/stats");

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 md:py-14">
            <section className="grid lg:grid-cols-12 gap-10 items-end">
                <div className="lg:col-span-7">
                    <span className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-muted-foreground">
                        <Sparkles size={14} className="text-accent" />
                        Spring Term · 2026
                    </span>
                    <h1
                        data-testid="home-hero-title"
                        className="mt-4 font-display text-4xl sm:text-5xl lg:text-6xl tracking-tight text-primary"
                    >
                        The registrar's console,
                        <br />
                        <span className="font-serif-academic italic font-normal text-accent">
                            distilled.
                        </span>
                    </h1>
                    <p className="mt-5 text-base md:text-lg text-muted-foreground max-w-xl leading-relaxed">
                        Scholaris keeps the entire student lifecycle in one
                        unhurried place — admissions, enrollment, and grade
                        records — so faculty can spend less time chasing data
                        and more time teaching.
                    </p>
                    <div className="mt-8 flex flex-wrap gap-3">
                        <Button
                            asChild
                            data-testid="home-cta-students"
                            size="lg"
                            className="rounded-full px-6"
                        >
                            <Link to="/students">
                                Open Student Roster
                                <ArrowUpRight size={16} className="ml-1" />
                            </Link>
                        </Button>
                        <Button
                            asChild
                            data-testid="home-cta-courses"
                            size="lg"
                            variant="outline"
                            className="rounded-full px-6"
                        >
                            <Link to="/courses">Browse Courses</Link>
                        </Button>
                    </div>
                </div>

                <div className="lg:col-span-5">
                    <div className="relative rounded-lg overflow-hidden border border-border bg-card grain-overlay">
                        <img
                            alt="Academic library interior"
                            src="https://images.unsplash.com/photo-1547459671-6d95eed7af1b?crop=entropy&cs=srgb&fm=jpg&ixlib=rb-4.1.0&q=85&w=1400"
                            className="w-full h-[320px] object-cover"
                        />
                        <div className="absolute inset-0 bg-gradient-to-tr from-primary/70 via-primary/20 to-transparent" />
                        <div className="absolute bottom-5 left-5 right-5 text-white">
                            <p className="text-xs uppercase tracking-[0.18em] text-white/70">
                                Featured wing
                            </p>
                            <p className="font-display text-2xl mt-1">
                                Hartwell Memorial Library
                            </p>
                        </div>
                    </div>
                </div>
            </section>

            <section className="mt-14">
                <div className="flex items-baseline justify-between">
                    <h2 className="font-display text-2xl tracking-tight">
                        Today at a glance
                    </h2>
                    <Link
                        to="/students"
                        className="text-sm text-accent hover:underline underline-offset-4"
                    >
                        View roster →
                    </Link>
                </div>

                <div className="mt-5">
                    {loading ? (
                        <Spinner label="Calculating stats" />
                    ) : error ? (
                        <ErrorState message={error} onRetry={refetch} />
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                            <StatCard
                                testId="stat-students"
                                icon={Users}
                                label="Active Students"
                                value={stats?.students ?? 0}
                                accent="bg-primary/10 text-primary"
                            />
                            <StatCard
                                testId="stat-courses"
                                icon={BookOpenText}
                                label="Courses Offered"
                                value={stats?.courses ?? 0}
                                accent="bg-accent/10 text-accent"
                            />
                            <StatCard
                                testId="stat-enrollments"
                                icon={NotebookPen}
                                label="Total Enrollments"
                                value={stats?.enrollments ?? 0}
                                accent="bg-amber-100 text-amber-800"
                            />
                            <StatCard
                                testId="stat-avg-grade"
                                icon={GraduationCap}
                                label="Avg. Grade"
                                value={
                                    stats?.avg_grade !== undefined
                                        ? Number(stats.avg_grade).toFixed(1)
                                        : "—"
                                }
                                accent="bg-emerald-100 text-emerald-800"
                            />
                        </div>
                    )}
                </div>
            </section>
        </div>
    );
}
