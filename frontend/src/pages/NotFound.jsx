import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";

export default function NotFound() {
    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
            <div className="grid lg:grid-cols-2 gap-10 items-center">
                <div>
                    <p className="text-xs font-semibold tracking-[0.22em] uppercase text-accent">
                        Error · 404
                    </p>
                    <h1
                        data-testid="not-found-title"
                        className="mt-3 font-display text-5xl md:text-6xl tracking-tight text-primary"
                    >
                        This page is{" "}
                        <span className="font-serif-academic italic font-normal">
                            not on the syllabus.
                        </span>
                    </h1>
                    <p className="mt-5 text-muted-foreground max-w-md">
                        The address you tried doesn't match anything in our
                        catalogue. Head back to the roster — the rest of the
                        records are right where you left them.
                    </p>
                    <div className="mt-8 flex gap-3">
                        <Button asChild className="rounded-full px-6">
                            <Link to="/" data-testid="nf-home">
                                <ArrowLeft size={16} className="mr-1.5" />
                                Return home
                            </Link>
                        </Button>
                        <Button
                            asChild
                            variant="outline"
                            className="rounded-full px-6"
                        >
                            <Link to="/students" data-testid="nf-students">
                                View students
                            </Link>
                        </Button>
                    </div>
                </div>

                <div className="relative rounded-lg overflow-hidden border border-border bg-card grain-overlay aspect-[4/3]">
                    <img
                        alt="Empty academic library"
                        src="https://images.unsplash.com/photo-1547459671-6d95eed7af1b?crop=entropy&cs=srgb&fm=jpg&ixlib=rb-4.1.0&q=85&w=1200"
                        className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-tr from-primary/60 via-primary/10 to-transparent" />
                </div>
            </div>
        </div>
    );
}
