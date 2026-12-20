import AdminDashboard from "./AdminDashboard";
import TeacherDashboard from "./TeacherDashboard";
import StudentDashboard from "./StudentDashboard";

export default function RoleDashboardRouter({ user }) {
    const role = (user?.role || "admin").toLowerCase();
    if (role === "teacher") return <TeacherDashboard user={user} />;
    if (role === "student") return <StudentDashboard user={user} />;
    return <AdminDashboard user={user} />;
}