import { Outlet } from "react-router-dom";
import Navbar from "./Navbar";
import { Toaster } from "sonner";

export default function Layout() {
    return (
        <div className="min-h-screen bg-background flex flex-col">
            <Navbar />
            <main className="flex-1">
                <Outlet />
            </main>
            <footer className="border-t border-border/70 py-6 mt-12">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between text-xs text-muted-foreground">
                    <span>
                        © {new Date().getFullYear()} Scholaris ·
                        Office of the Registrar
                    </span>
                    <span className="font-serif-academic italic">
                        Veritas in Studiis
                    </span>
                </div>
            </footer>
            <Toaster richColors position="top-right" />
        </div>
    );
}
