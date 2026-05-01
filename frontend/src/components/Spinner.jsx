import { Loader2 } from "lucide-react";

export const Spinner = ({ label = "Loading", size = 20 }) => {
    return (
        <div
            data-testid="loading-spinner"
            className="flex items-center justify-center gap-3 text-muted-foreground py-10"
            role="status"
            aria-live="polite"
        >
            <Loader2 className="animate-spin" size={size} />
            <span className="text-sm tracking-wide">{label}…</span>
        </div>
    );
};

export const ErrorState = ({ message, onRetry }) => (
    <div
        data-testid="error-message"
        className="border border-destructive/30 bg-destructive/5 text-destructive rounded-md px-4 py-3 flex items-center justify-between"
        role="alert"
    >
        <span className="text-sm">{message || "Something went wrong"}</span>
        {onRetry ? (
            <button
                data-testid="retry-button"
                onClick={onRetry}
                className="text-xs font-semibold uppercase tracking-wider underline underline-offset-4 hover:opacity-80"
            >
                Retry
            </button>
        ) : null}
    </div>
);
