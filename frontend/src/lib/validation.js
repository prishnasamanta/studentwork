// Lightweight client-side validators for the student form.
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateStudent({ name, email, grade }) {
    const errors = {};
    if (!name || !String(name).trim()) {
        errors.name = "Name is required.";
    } else if (String(name).trim().length < 2) {
        errors.name = "Name must be at least 2 characters.";
    }

    if (!email || !String(email).trim()) {
        errors.email = "Email is required.";
    } else if (!EMAIL_RE.test(String(email).trim())) {
        errors.email = "Enter a valid email address.";
    }

    const gradeNum = Number(grade);
    if (grade === "" || grade === null || grade === undefined) {
        errors.grade = "Grade is required.";
    } else if (Number.isNaN(gradeNum)) {
        errors.grade = "Grade must be a number.";
    } else if (gradeNum < 0 || gradeNum > 100) {
        errors.grade = "Grade must be between 0 and 100.";
    }
    return errors;
}

export function gradeBand(grade) {
    const n = Number(grade);
    if (Number.isNaN(n)) return { label: "—", tone: "neutral" };
    if (n >= 85) return { label: "Honors", tone: "success" };
    if (n >= 70) return { label: "Good", tone: "neutral" };
    if (n >= 50) return { label: "Passing", tone: "warning" };
    return { label: "At risk", tone: "destructive" };
}
