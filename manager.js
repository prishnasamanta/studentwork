const fs = require('fs').promises;
const path = require('path');

const filePath = path.join(__dirname, 'data', 'students.json');

// Helper to read data
async function readData() {
    try {
        const data = await fs.readFile(filePath, 'utf8');
        return JSON.parse(data);
    } catch (error) {
        // If file doesn't exist or is corrupted, return empty array
        return [];
    }
}

// Helper to save data
async function saveData(students) {
    await fs.writeFile(filePath, JSON.stringify(students, null, 2));
}

// 4. Input Validation
function validateStudent(student) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!student.name || student.name.trim() === "") throw new Error("Name is required.");
    if (!emailRegex.test(student.email)) throw new Error("Invalid email format.");
    if (student.grade < 0 || student.grade > 100 || typeof student.grade !== 'number') {
        throw new Error("Grade must be a number between 0 and 100.");
    }
}

async function addStudent(newStudent) {
    const students = await readData();
    if (students.find(s => s.id === newStudent.id)) throw new Error("Duplicate ID.");
    validateStudent(newStudent);
    students.push(newStudent);
    await saveData(students);
    return newStudent;
}

async function removeStudent(id) {
    let students = await readData();
    const initialLength = students.length;
    students = students.filter(s => s.id !== id);
    if (students.length === initialLength) throw new Error("Student not found.");
    await saveData(students);
}

async function updateGrade(id, newGrade) {
    const students = await readData();
    const student = students.find(s => s.id === id);
    if (!student) throw new Error("Student not found.");
    if (newGrade < 0 || newGrade > 100) throw new Error("Invalid grade.");
    student.grade = newGrade;
    await saveData(students);
    return student;
}

async function listStudents() {
    return await readData();
}

module.exports = { addStudent, removeStudent, updateGrade, listStudents };

