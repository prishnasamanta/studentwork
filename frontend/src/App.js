import "@/App.css";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Layout from "@/components/Layout";
import Home from "@/pages/Home";
import StudentsPage from "@/pages/StudentsPage";
import CoursesPage from "@/pages/CoursesPage";
import StudentDetail from "@/pages/StudentDetail";
import NotFound from "@/pages/NotFound";

function App() {
    return (
        <div className="App">
            <BrowserRouter>
                <Routes>
                    <Route element={<Layout />}>
                        <Route path="/" element={<Home />} />
                        <Route path="/students" element={<StudentsPage />} />
                        <Route
                            path="/students/:id"
                            element={<StudentDetail />}
                        />
                        <Route path="/courses" element={<CoursesPage />} />
                        <Route path="*" element={<NotFound />} />
                    </Route>
                </Routes>
            </BrowserRouter>
        </div>
    );
}

export default App;
