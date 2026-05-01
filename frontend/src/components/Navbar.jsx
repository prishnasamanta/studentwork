import { NavLink, Link } from "react-router-dom";
import { GraduationCap } from "lucide-react";
import { cn } from "@/lib/utils";

const links = [
    { to: "/", label: "Home", end: true, testId: "nav-home-link" },
    { to: "/students", label: "Students", testId: "nav-students-link" },
    { to: "/courses", label: "Courses", testId: "nav-courses-link" },
];

export default function Navbar() {
    return (
        <header
            data-testid="primary-navbar"
            className="sticky top-0 z-40 bg-primary text-primary-foreground border-b border-primary/40"
        >
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
                <Link
                    to="/"
                    data-testid="brand-logo"
                    className="flex items-center gap-2 group"
                >
                    <span className="grid place-items-center h-9 w-9 rounded-md bg-white/10 ring-1 ring-white/15 group-hover:bg-white/15 transition-colors">
                        <GraduationCap size={18} />
                    </span>
                    <div className="leading-tight">
                        <p className="font-display font-bold tracking-tight text-base">
                            Scholaris
                        </p>
                        <p className="text-[10px] uppercase tracking-[0.18em] text-white/60">
                            Registrar Console
                        </p>
                    </div>
                </Link>

                <nav className="flex items-center gap-1">
                    {links.map((l) => (
                        <NavLink
                            key={l.to}
                            to={l.to}
                            end={l.end}
                            data-testid={l.testId}
                            className={({ isActive }) =>
                                cn(
                                    "px-3 py-2 rounded-md text-sm font-medium transition-colors",
                                    isActive
                                        ? "bg-white/15 text-white"
                                        : "text-white/70 hover:text-white hover:bg-white/10",
                                )
                            }
                        >
                            {l.label}
                        </NavLink>
                    ))}
                </nav>

                <div
                    data-testid="user-pill"
                    className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/5 ring-1 ring-white/10 text-xs"
                >
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    <span className="text-white/80">Admin · Spring '26</span>
                </div>
            </div>
        </header>
    );
}
