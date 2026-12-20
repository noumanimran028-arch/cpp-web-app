#include <iostream>
#include <memory>
#include <string>
#include <cctype>
#include "httplib.h"
#include <nlohmann/json.hpp>
#include "Department.h"

using namespace std;
using json = nlohmann::json;

// ---------- Helper Functions ----------

json errorResponse(string message) {
    return {
        {"success", false},
        {"message", message}
    };
}

string normalizeEntryType(const string& raw) {
    string lower = raw;
    for (char& c : lower) {
        c = static_cast<char>(tolower(static_cast<unsigned char>(c)));
    }
    return (lower == "note" || lower == "notes") ? "note" : "assignment";
}

bool isAdmin(const httplib::Request& req, const Admin& admin) {
    if (!req.has_header("X-Admin-UID")) {
        return false;
    }

    return req.get_header_value("X-Admin-UID")
           == admin.getFirebaseUid();
}

bool isTeacherInSemester(const Semester& sem, const string& uid) {
    if (uid.empty()) return false;
    for (int k = 0; k < sem.getTeacherCount(); k++) {
        if (sem.getTeacherAt(k).getFirebaseUid() == uid) {
            return true;
        }
    }
    return false;
}

bool isTeacherAllowedForDeptSem(const DepartmentManager& manager,
                                const string& uid,
                                int departmentId,
                                int semesterId) {
    if (uid.empty() || departmentId <= 0 || semesterId <= 0) return false;
    int dIdx = manager.findDepartmentIndex(departmentId);
    if (dIdx == -1) return false;
    const Department& dept = manager.getDepartmentAt(dIdx);
    int sIdx = dept.findSemesterIndex(semesterId);
    if (sIdx == -1) return false;
    return isTeacherInSemester(dept.getSemesterAt(sIdx), uid);
}

bool isAuthorizedStaffOrAdmin(const httplib::Request& req,
    const Admin& admin,
    const DepartmentManager& manager) {
    if (isAdmin(req, admin)) {
        return true;
    }

    string uid = req.has_header("X-User-UID")
        ? req.get_header_value("X-User-UID")
        : req.get_param_value("uid");

    if (uid.empty()) {
        return false;
    }

    int dId = 0, sId = 0, tId = 0;
    string dName, sName, tName;
    return manager.findTeacherByUid(uid, dId, dName, sId, sName, tId, tName);
}

bool parseIntParam(const httplib::Request& req, const string& key, int& out) {
    if (!req.has_param(key) || req.get_param_value(key).empty()) {
        out = 0;
        return true;
    }
    try {
        out = stoi(req.get_param_value(key));
        return true;
    }
    catch (...) {
        return false;
    }
}

void sendJson(httplib::Response& res, const json& data,
              int status = 200) {
    res.status = status;
    res.set_content(data.dump(), "application/json");
}

// ---------- Main ----------

int main() {

    auto managerPtr = make_unique<DepartmentManager>();
    DepartmentManager& manager = *managerPtr;

    Admin admin(
        1,
        "Nouman",
        manager,
        "LXowFz02xvYDMnbP8mMKUgcKeKw1"
    );

    httplib::Server server;

    // Enable CORS for React development
    server.Options(R"(.*)", [](const httplib::Request&,
        httplib::Response& res) {
        res.set_header("Access-Control-Allow-Origin", "*");
        res.set_header("Access-Control-Allow-Methods",
            "GET, POST, PUT, DELETE, OPTIONS");
        res.set_header("Access-Control-Allow-Headers",
            "Content-Type, X-Admin-UID, X-User-UID");
        res.status = 204;
    });

    server.set_pre_routing_handler(
        [](const httplib::Request& req, httplib::Response& res)
        -> httplib::Server::HandlerResponse {

        res.set_header("Access-Control-Allow-Origin", "*");
        res.set_header("Access-Control-Allow-Methods",
            "GET, POST, PUT, DELETE, OPTIONS");
        res.set_header("Access-Control-Allow-Headers",
            "Content-Type, X-Admin-UID, X-User-UID");

        if (req.method == "OPTIONS") {
            res.status = 204;
            return httplib::Server::HandlerResponse::Handled;
        }

        return httplib::Server::HandlerResponse::Unhandled;
    });

    // ---------- Admin Login ----------

    server.Post("/api/admin/login",
        [&](const httplib::Request& req, httplib::Response& res) {

        try {
            json body = json::parse(req.body);
            string uid = body.value("uid", "");

            if (uid.empty()) {
                sendJson(res, errorResponse("UID is required"), 400);
                return;
            }

            if (uid != admin.getFirebaseUid()) {
                sendJson(res, errorResponse("Admin not found"), 401);
                return;
            }

            sendJson(res, {
                {"success", true},
                {"message", "Admin login successful"},
                {"user", {
                    {"id", admin.getAdminId()},
                    {"name", admin.getAdminName()},
                    {"role", "admin"},
                    {"uid", admin.getFirebaseUid()}
                }}
            });
        }
        catch (...) {
            sendJson(res, errorResponse("Invalid JSON"), 400);
        }
    });

    // ---------- Add Department ----------

    server.Post("/api/departments",
        [&](const httplib::Request& req, httplib::Response& res) {

        if (!isAdmin(req, admin)) {
            sendJson(res, errorResponse("Admin not authorized"), 401);
            return;
        }

        try {
            json body = json::parse(req.body);

            int id = body.value("id", 0);
            string name = body.value("name", "");

            if (admin.addDepartment(id, name)) {
                sendJson(res, {
                    {"success", true},
                    {"message", "Department added successfully"}
                }, 201);
            }
            else {
                sendJson(res, errorResponse(
                    "Department could not be added. Check ID, name or capacity."
                ), 400);
            }
        }
        catch (...) {
            sendJson(res, errorResponse("Invalid JSON"), 400);
        }
    });

    // ---------- Get Departments ----------

    server.Get("/api/departments",
        [&](const httplib::Request& req, httplib::Response& res) {

        if (!isAdmin(req, admin)) {
            sendJson(res, errorResponse("Admin not authorized"), 401);
            return;
        }

        json departments = json::array();

        for (int i = 0; i < admin.getDepartmentCount(); i++) {
            const Department& dept = admin.getDepartmentAt(i);
            json semesters = json::array();

            for (int j = 0; j < 8; j++) {
                const Semester& sem = dept.getSemesterAt(j);
                semesters.push_back({
                    {"id", sem.getSemesterId()},
                    {"number", sem.getSemesterNumber()},
                    {"name", sem.getSemesterName()},
                    {"totalSeats", admin.getSemesterTotalSeats(i, j)},
                    {"admittedStudents", admin.getSemesterAdmittedStudents(i, j)},
                    {"remainingSeats", admin.getSemesterRemainingSeats(i, j)}
                });
            }

            departments.push_back({
                {"id", dept.getDepartmentId()},
                {"name", dept.getDepartmentName()},
                {"semesters", semesters}
            });
        }

        sendJson(res, {
            {"success", true},
            {"departments", departments}
        });
    });

    // ---------- Add Student ----------

    server.Post("/api/students",
        [&](const httplib::Request& req, httplib::Response& res) {

        if (!isAdmin(req, admin)) {
            sendJson(res, errorResponse("Admin not authorized"), 401);
            return;
        }

        try {
            json body = json::parse(req.body);

            int departmentId = body.value("departmentId", 0);
            int semesterId = body.value("semesterId", 0);
            int studentId = body.value("studentId", 0);

            string name = body.value("name", "");
            string uid = body.value("uid", "");

            if (admin.addStudent(
                departmentId, semesterId, studentId,
                name, "Student", uid
            )) {
                sendJson(res, {
                    {"success", true},
                    {"message", "Student added successfully"}
                }, 201);
            }
            else {
                sendJson(res, errorResponse("Student could not be added"), 400);
            }
        }
        catch (...) {
            sendJson(res, errorResponse("Invalid JSON"), 400);
        }
    });

    // ---------- Update Student ----------

    server.Put(R"(/api/students/(\d+))",
        [&](const httplib::Request& req, httplib::Response& res) {

        if (!isAdmin(req, admin)) {
            sendJson(res, errorResponse("Admin not authorized"), 401);
            return;
        }

        try {
            int currentId = stoi(req.matches[1]);
            json body = json::parse(req.body);

            int deptId = body.value("departmentId", 0);
            int semId = body.value("semesterId", 0);
            int newId = body.value("id", body.value("studentId", currentId));
            string name = body.value("name", "");
            string role = body.value("role", "Student");
            string uid = body.value("uid", "");

            if (newId <= 0 || name.empty()) {
                sendJson(res, errorResponse("Valid student ID and name are required"), 400);
                return;
            }

            if (admin.updateStudent(currentId, deptId, semId, newId, name, role, uid)) {
                sendJson(res, {
                    {"success", true},
                    {"message", "Student updated successfully"}
                });
            }
            else {
                sendJson(res, errorResponse("Student not found or duplicate ID"), 400);
            }
        }
        catch (...) {
            sendJson(res, errorResponse("Invalid request or JSON"), 400);
        }
    });

    // ---------- Delete Student ----------

    server.Delete(R"(/api/students/(\d+))",
        [&](const httplib::Request& req, httplib::Response& res) {

        if (!isAdmin(req, admin)) {
            sendJson(res, errorResponse("Admin not authorized"), 401);
            return;
        }

        int deptId = 0, semId = 0;
        if (!parseIntParam(req, "departmentId", deptId) ||
            !parseIntParam(req, "semesterId", semId)) {
            sendJson(res, errorResponse("Invalid departmentId or semesterId"), 400);
            return;
        }

        try {
            int id = stoi(req.matches[1]);
            if (admin.deleteStudent(id, deptId, semId)) {
                sendJson(res, {
                    {"success", true},
                    {"message", "Student deleted successfully"}
                });
            }
            else {
                sendJson(res, errorResponse("Student not found"), 404);
            }
        }
        catch (...) {
            sendJson(res, errorResponse("Invalid student ID"), 400);
        }
    });

    // ---------- Add Teacher ----------

    server.Post("/api/teachers",
        [&](const httplib::Request& req, httplib::Response& res) {

        if (!isAdmin(req, admin)) {
            sendJson(res, errorResponse("Admin not authorized"), 401);
            return;
        }

        try {
            json body = json::parse(req.body);

            int departmentId = body.value("departmentId", 0);
            int semesterId = body.value("semesterId", 0);
            int teacherId = body.value("teacherId", 0);

            string name = body.value("name", "");
            string uid = body.value("uid", "");

            if (admin.addTeacher(
                departmentId, semesterId, teacherId, name, uid
            )) {
                sendJson(res, {
                    {"success", true},
                    {"message", "Teacher added successfully"}
                }, 201);
            }
            else {
                sendJson(res, errorResponse("Teacher could not be added"), 400);
            }
        }
        catch (...) {
            sendJson(res, errorResponse("Invalid JSON"), 400);
        }
    });

    // ---------- Update Teacher ----------

    server.Put(R"(/api/teachers/(\d+))",
        [&](const httplib::Request& req, httplib::Response& res) {

        if (!isAdmin(req, admin)) {
            sendJson(res, errorResponse("Admin not authorized"), 401);
            return;
        }

        try {
            int currentId = stoi(req.matches[1]);
            json body = json::parse(req.body);

            int deptId = body.value("departmentId", 0);
            int semId = body.value("semesterId", 0);
            int newId = body.value("id", body.value("teacherId", currentId));
            string name = body.value("name", "");
            string uid = body.value("uid", "");

            if (newId <= 0 || name.empty()) {
                sendJson(res, errorResponse("Valid teacher ID and name are required"), 400);
                return;
            }

            if (admin.updateTeacher(currentId, deptId, semId, newId, name, uid)) {
                sendJson(res, {
                    {"success", true},
                    {"message", "Teacher updated successfully"}
                });
            }
            else {
                sendJson(res, errorResponse("Teacher not found or duplicate ID"), 400);
            }
        }
        catch (...) {
            sendJson(res, errorResponse("Invalid request or JSON"), 400);
        }
    });

    // ---------- Delete Teacher ----------

    server.Delete(R"(/api/teachers/(\d+))",
        [&](const httplib::Request& req, httplib::Response& res) {

        if (!isAdmin(req, admin)) {
            sendJson(res, errorResponse("Admin not authorized"), 401);
            return;
        }

        int deptId = 0, semId = 0;
        if (!parseIntParam(req, "departmentId", deptId) ||
            !parseIntParam(req, "semesterId", semId)) {
            sendJson(res, errorResponse("Invalid departmentId or semesterId"), 400);
            return;
        }

        try {
            int id = stoi(req.matches[1]);
            if (admin.deleteTeacher(id, deptId, semId)) {
                sendJson(res, {
                    {"success", true},
                    {"message", "Teacher deleted successfully"}
                });
            }
            else {
                sendJson(res, errorResponse("Teacher not found"), 404);
            }
        }
        catch (...) {
            sendJson(res, errorResponse("Invalid teacher ID"), 400);
        }
    });

    // ---------- Add Course ----------

    server.Post("/api/courses",
        [&](const httplib::Request& req, httplib::Response& res) {

        if (!isAdmin(req, admin)) {
            sendJson(res, errorResponse("Admin not authorized"), 401);
            return;
        }

        try {
            json body = json::parse(req.body);

            int departmentId = body.value("departmentId", 0);
            int semesterId = body.value("semesterId", 0);
            int courseId = body.value("courseId", 0);

            string name = body.value("name", "");

            if (admin.addCourse(
                departmentId, semesterId, courseId, name
            )) {
                sendJson(res, {
                    {"success", true},
                    {"message", "Course added successfully"}
                }, 201);
            }
            else {
                sendJson(res, errorResponse("Course could not be added"), 400);
            }
        }
        catch (...) {
            sendJson(res, errorResponse("Invalid JSON"), 400);
        }
    });

    // ---------- Update Course ----------

    server.Put(R"(/api/courses/(\d+))",
        [&](const httplib::Request& req, httplib::Response& res) {

        if (!isAdmin(req, admin)) {
            sendJson(res, errorResponse("Admin not authorized"), 401);
            return;
        }

        try {
            int currentId = stoi(req.matches[1]);
            json body = json::parse(req.body);

            int deptId = body.value("departmentId", 0);
            int semId = body.value("semesterId", 0);
            int newId = body.value("id", body.value("courseId", currentId));
            string name = body.value("name", "");

            if (newId <= 0 || name.empty()) {
                sendJson(res, errorResponse("Valid course ID and name are required"), 400);
                return;
            }

            if (admin.updateCourse(currentId, deptId, semId, newId, name)) {
                sendJson(res, {
                    {"success", true},
                    {"message", "Course updated successfully"}
                });
            }
            else {
                sendJson(res, errorResponse("Course not found or duplicate ID"), 400);
            }
        }
        catch (...) {
            sendJson(res, errorResponse("Invalid request or JSON"), 400);
        }
    });

    // ---------- Delete Course ----------

    server.Delete(R"(/api/courses/(\d+))",
        [&](const httplib::Request& req, httplib::Response& res) {

        if (!isAdmin(req, admin)) {
            sendJson(res, errorResponse("Admin not authorized"), 401);
            return;
        }

        int deptId = 0, semId = 0;
        if (!parseIntParam(req, "departmentId", deptId) ||
            !parseIntParam(req, "semesterId", semId)) {
            sendJson(res, errorResponse("Invalid departmentId or semesterId"), 400);
            return;
        }

        try {
            int id = stoi(req.matches[1]);
            if (admin.deleteCourse(id, deptId, semId)) {
                sendJson(res, {
                    {"success", true},
                    {"message", "Course deleted successfully"}
                });
            }
            else {
                sendJson(res, errorResponse("Course not found"), 404);
            }
        }
        catch (...) {
            sendJson(res, errorResponse("Invalid course ID"), 400);
        }
    });

    // ---------- Assign Teacher to Course ----------

    server.Post("/api/assign-teacher",
        [&](const httplib::Request& req, httplib::Response& res) {

        if (!isAdmin(req, admin)) {
            sendJson(res, errorResponse("Admin not authorized"), 401);
            return;
        }

        try {
            json body = json::parse(req.body);

            int departmentId = body.value("departmentId", 0);
            int semesterId = body.value("semesterId", 0);
            int courseId = body.value("courseId", 0);
            int teacherId = body.value("teacherId", 0);

            string teacherName = body.value("teacherName", "");

            if (admin.assignTeacherToCourse(
                departmentId, semesterId, courseId,
                teacherId, teacherName
            )) {
                sendJson(res, {
                    {"success", true},
                    {"message", "Teacher assigned successfully"}
                });
            }
            else {
                sendJson(res, errorResponse("Teacher assignment failed"), 400);
            }
        }
        catch (...) {
            sendJson(res, errorResponse("Invalid JSON"), 400);
        }
    });

    // ---------- Get Students ----------

    server.Get("/api/students",
        [&](const httplib::Request& req, httplib::Response& res) {

        if (!isAdmin(req, admin)) {
            sendJson(res, errorResponse("Admin not authorized"), 401);
            return;
        }

        json students = json::array();

        for (int i = 0; i < admin.getDepartmentCount(); i++) {
            const Department& dept = admin.getDepartmentAt(i);

            for (int j = 0; j < 8; j++) {
                const Semester& sem = dept.getSemesterAt(j);

                for (int k = 0; k < sem.getStudentCount(); k++) {
                    const Student& student = sem.getStudentAt(k);

                    students.push_back({
                        {"id", student.getStudentId()},
                        {"name", student.getStudentName()},
                        {"role", student.getRole()},
                        {"uid", student.getFirebaseUid()},
                        {"departmentId", dept.getDepartmentId()},
                        {"departmentName", dept.getDepartmentName()},
                        {"semesterId", sem.getSemesterId()},
                        {"semesterName", sem.getSemesterName()}
                    });
                }
            }
        }

        sendJson(res, {
            {"success", true},
            {"students", students}
        });
    });

    // ---------- Get Teachers ----------

    server.Get("/api/teachers",
        [&](const httplib::Request& req, httplib::Response& res) {

        if (!isAdmin(req, admin)) {
            sendJson(res, errorResponse("Admin not authorized"), 401);
            return;
        }

        json teachers = json::array();

        for (int i = 0; i < admin.getDepartmentCount(); i++) {
            const Department& dept = admin.getDepartmentAt(i);

            for (int j = 0; j < 8; j++) {
                const Semester& sem = dept.getSemesterAt(j);

                for (int k = 0; k < sem.getTeacherCount(); k++) {
                    const Teacher& teacher = sem.getTeacherAt(k);

                    teachers.push_back({
                        {"id", teacher.getTeacherId()},
                        {"name", teacher.getTeacherName()},
                        {"uid", teacher.getFirebaseUid()},
                        {"departmentId", dept.getDepartmentId()},
                        {"departmentName", dept.getDepartmentName()},
                        {"semesterId", sem.getSemesterId()},
                        {"semesterName", sem.getSemesterName()}
                    });
                }
            }
        }

        sendJson(res, {
            {"success", true},
            {"teachers", teachers}
        });
    });

    // ---------- Get Courses ----------

    server.Get("/api/courses",
        [&](const httplib::Request& req, httplib::Response& res) {

        if (!isAdmin(req, admin)) {
            sendJson(res, errorResponse("Admin not authorized"), 401);
            return;
        }

        json courses = json::array();

        for (int i = 0; i < admin.getDepartmentCount(); i++) {
            const Department& dept = admin.getDepartmentAt(i);

            for (int j = 0; j < 8; j++) {
                const Semester& sem = dept.getSemesterAt(j);

                for (int k = 0; k < sem.getCourseCount(); k++) {
                    const Course& course = sem.getCourseAt(k);

                    courses.push_back({
                        {"id", course.getCourseId()},
                        {"name", course.getCourseName()},
                        {"assignedTeacherId", course.getAssignedTeacherId()},
                        {"assignedTeacherName", course.getAssignedTeacherName()},
                        {"departmentId", dept.getDepartmentId()},
                        {"departmentName", dept.getDepartmentName()},
                        {"semesterId", sem.getSemesterId()},
                        {"semesterName", sem.getSemesterName()}
                    });
                }
            }
        }

        sendJson(res, {
            {"success", true},
            {"courses", courses}
        });
    });

    // ---------- Teacher Own Data (Different Teacher IDs Per Semester, Same UID) ----------

    server.Get("/api/teacher/me",
        [&](const httplib::Request& req, httplib::Response& res) {

        string uid = req.get_param_value("uid");
        if (uid.empty() && req.has_header("X-User-UID")) {
            uid = req.get_header_value("X-User-UID");
        }
        if (uid.empty()) {
            sendJson(res, errorResponse("Teacher UID is required"), 400);
            return;
        }

        int primaryDeptId = 0, primarySemId = 0, primaryTeacherId = 0;
        string primaryDeptName, primarySemName, teacherName;

        if (!manager.findTeacherByUid(
                uid, primaryDeptId, primaryDeptName, primarySemId, primarySemName, primaryTeacherId, teacherName)) {
            sendJson(res, errorResponse("Teacher record not found"), 404);
            return;
        }

        int teacherIds[200];
        int teacherIdCount = 0;

        for (int i = 0; i < manager.getDepartmentCount(); i++) {
            const Department& dept = manager.getDepartmentAt(i);
            for (int j = 0; j < 8; j++) {
                const Semester& sem = dept.getSemesterAt(j);
                for (int k = 0; k < sem.getTeacherCount(); k++) {
                    const Teacher& t = sem.getTeacherAt(k);
                    if (t.getFirebaseUid() == uid && teacherIdCount < 200) {
                        teacherIds[teacherIdCount++] = t.getTeacherId();
                    }
                }
            }
        }

        json assignedCourses = json::array();
        for (int i = 0; i < manager.getDepartmentCount(); i++) {
            const Department& dept = manager.getDepartmentAt(i);
            for (int j = 0; j < 8; j++) {
                const Semester& sem = dept.getSemesterAt(j);

                int semTeacherId = 0;
                for (int k = 0; k < sem.getTeacherCount(); k++) {
                    if (sem.getTeacherAt(k).getFirebaseUid() == uid) {
                        semTeacherId = sem.getTeacherAt(k).getTeacherId();
                        break;
                    }
                }

                for (int k = 0; k < sem.getCourseCount(); k++) {
                    const Course& c = sem.getCourseAt(k);

                    bool matched = (semTeacherId != 0 && c.getAssignedTeacherId() == semTeacherId);
                    for (int m = 0; m < teacherIdCount && !matched; m++) {
                        if (c.getAssignedTeacherId() == teacherIds[m]) {
                            matched = true;
                        }
                    }

                    if (matched) {
                        assignedCourses.push_back({
                            {"id", c.getCourseId()},
                            {"name", c.getCourseName()},
                            {"assignedTeacherId", c.getAssignedTeacherId()},
                            {"departmentId", dept.getDepartmentId()},
                            {"departmentName", dept.getDepartmentName()},
                            {"semesterId", sem.getSemesterId()},
                            {"semesterName", sem.getSemesterName()}
                        });
                    }
                }
            }
        }

        sendJson(res, {
            {"success", true},
            {"teacher", {
                {"id", primaryTeacherId},
                {"name", teacherName},
                {"uid", uid},
                {"role", "teacher"},
                {"departmentId", primaryDeptId},
                {"departmentName", primaryDeptName},
                {"semesterId", primarySemId},
                {"semesterName", primarySemName}
            }},
            {"courses", assignedCourses}
        });
    });

    // ---------- Student Own Data ----------

    server.Get("/api/student/me",
        [&](const httplib::Request& req, httplib::Response& res) {

        string uid = req.get_param_value("uid");
        if (uid.empty() && req.has_header("X-User-UID")) {
            uid = req.get_header_value("X-User-UID");
        }
        if (uid.empty()) {
            sendJson(res, errorResponse("Student UID is required"), 400);
            return;
        }

        int deptId = 0, semId = 0, semNumber = 0, studentId = 0;
        string deptName, semName, studentName, role;

        if (!manager.findStudentByUid(
                uid, deptId, deptName, semId, semName, semNumber, studentId, studentName, role)) {
            sendJson(res, errorResponse("Student record not found"), 404);
            return;
        }

        json semesterCourses = json::array();
        int dIdx = manager.findDepartmentIndex(deptId);
        if (dIdx != -1) {
            const Department& dept = manager.getDepartmentAt(dIdx);
            int sIdx = dept.findSemesterIndex(semId);
            if (sIdx != -1) {
                const Semester& sem = dept.getSemesterAt(sIdx);
                for (int k = 0; k < sem.getCourseCount(); k++) {
                    const Course& c = sem.getCourseAt(k);
                    semesterCourses.push_back({
                        {"id", c.getCourseId()},
                        {"name", c.getCourseName()},
                        {"assignedTeacherId", c.getAssignedTeacherId()},
                        {"assignedTeacherName", c.getAssignedTeacherName()},
                        {"departmentId", deptId},
                        {"departmentName", deptName},
                        {"semesterId", semId},
                        {"semesterName", semName}
                    });
                }
            }
        }

        sendJson(res, {
            {"success", true},
            {"student", {
                {"id", studentId},
                {"rollNumber", studentId},
                {"name", studentName},
                {"uid", uid},
                {"role", role},
                {"departmentId", deptId},
                {"departmentName", deptName},
                {"semesterId", semId},
                {"semesterNumber", semNumber},
                {"semesterName", semName}
            }},
            {"courses", semesterCourses}
        });
    });

    // ---------- Teacher Upload Assignment / Notes (Strict Allowed Semester) ----------

    server.Post("/api/teacher/assignments",
        [&](const httplib::Request& req, httplib::Response& res) {

        try {
            json body = json::parse(req.body);

            string uid = body.value("uid", "");
            if (uid.empty() && req.has_header("X-User-UID")) {
                uid = req.get_header_value("X-User-UID");
            }

            int deptId = 0, semId = 0, foundTeacherId = 0;
            string deptName, semName, foundTeacherName;

            if (!manager.findTeacherByUid(
                    uid, deptId, deptName, semId, semName, foundTeacherId, foundTeacherName)) {
                sendJson(res, errorResponse("Unauthorized teacher UID"), 401);
                return;
            }

            int departmentId = body.value("departmentId", deptId);
            int semesterId = body.value("semesterId", semId);

            if (!isTeacherAllowedForDeptSem(manager, uid, departmentId, semesterId)) {
                sendJson(res, errorResponse(
                    "Access denied: You are not assigned to this department or semester."
                ), 403);
                return;
            }

            int assignmentId = body.value("assignmentId", 0);
            int courseId = body.value("courseId", 0);
            string title = body.value("title", "");
            string description = body.value("description", "");
            string dueDate = body.value("dueDate", "");
            string entryType = normalizeEntryType(body.value("entryType", "assignment"));
            string notesText = body.value("notesText", "");

            if (entryType == "note") {
                dueDate = "";
            }

            if (manager.uploadAssignment(
                    departmentId, semesterId, assignmentId, title, description,
                    dueDate, courseId, foundTeacherId, foundTeacherName)) {

                int dIdx = manager.findDepartmentIndex(departmentId);
                if (dIdx != -1) {
                    Department& dept = manager.getDepartmentAt(dIdx);
                    int sIdx = dept.findSemesterIndex(semesterId);
                    if (sIdx != -1) {
                        Semester& sem = dept.getSemesterAt(sIdx);
                        int aIdx = sem.findAssignmentIndex(assignmentId);
                        if (aIdx != -1) {
                            Assignment& created = const_cast<Assignment&>(sem.getAssignmentAt(aIdx));
created.setEntryType(entryType);
created.setNotesText(notesText);
created.setDueDate(dueDate);

                        }
                    }
                }

                sendJson(res, {
                    {"success", true},
                    {"message", entryType == "note"
                        ? "Notes uploaded to semester successfully"
                        : "Assignment uploaded to semester successfully"},
                    {"entryType", entryType}
                }, 201);
            } else {
                sendJson(res, errorResponse(
                    "Could not upload assignment. Check department, semester, or duplicate ID."
                ), 400);
            }
        }
        catch (...) {
            sendJson(res, errorResponse("Invalid JSON"), 400);
        }
    });

    // ---------- Student Submit Assignment Solution (Blocks Notes) ----------

    server.Post("/api/student/assignments/submit",
        [&](const httplib::Request& req, httplib::Response& res) {

        try {
            json body = json::parse(req.body);

            string uid = body.value("uid", "");
            if (uid.empty() && req.has_header("X-User-UID")) {
                uid = req.get_header_value("X-User-UID");
            }

            int deptId = 0, semId = 0, semNumber = 0, foundStudentId = 0;
            string deptName, semName, foundStudentName, role;

            if (!manager.findStudentByUid(
                    uid, deptId, deptName, semId, semName,
                    semNumber, foundStudentId, foundStudentName, role)) {
                sendJson(res, errorResponse("Unauthorized student UID"), 401);
                return;
            }

            int departmentId = body.value("departmentId", deptId);
            int semesterId = body.value("semesterId", semId);
            int assignmentId = body.value("assignmentId", 0);
            string solutionText = body.value("solutionText", "");

            if (assignmentId <= 0 || solutionText.empty()) {
                sendJson(res, errorResponse("Assignment ID and solution text are required"), 400);
                return;
            }

            int dIdx = manager.findDepartmentIndex(departmentId);
            if (dIdx != -1) {
                const Department& dept = manager.getDepartmentAt(dIdx);
                int sIdx = dept.findSemesterIndex(semesterId);
                if (sIdx != -1) {
                    const Semester& sem = dept.getSemesterAt(sIdx);
                    int aIdx = sem.findAssignmentIndex(assignmentId);
                    if (aIdx != -1 && normalizeEntryType(sem.getAssignmentAt(aIdx).getEntryType()) == "note") {
                        sendJson(res, errorResponse(
                            "Notes are read-only and do not accept submissions."
                        ), 400);
                        return;
                    }
                }
            }

            if (manager.submitAssignmentSolution(
                    departmentId, semesterId, assignmentId,
                    foundStudentId, foundStudentName, uid, solutionText)) {
                sendJson(res, {
                    {"success", true},
                    {"message", "Assignment solution submitted successfully"}
                }, 201);
            } else {
                sendJson(res, errorResponse("Assignment not found in selected department/semester"), 404);
            }
        }
        catch (...) {
            sendJson(res, errorResponse("Invalid JSON"), 400);
        }
    });

    // ---------- Get Assignments (by departmentId & semesterId + Teacher Scope Check) ----------

    server.Get("/api/assignments",
        [&](const httplib::Request& req, httplib::Response& res) {

        int filterDeptId = 0;
        int filterSemId = 0;

        if (!parseIntParam(req, "departmentId", filterDeptId) ||
            !parseIntParam(req, "semesterId", filterSemId)) {
            sendJson(res, errorResponse("Invalid departmentId or semesterId query parameter"), 400);
            return;
        }

        bool isAdminReq = isAdmin(req, admin);
        string requesterUid = req.has_header("X-User-UID")
            ? req.get_header_value("X-User-UID")
            : req.get_param_value("uid");

        bool isTeacherReq = false;
        if (!isAdminReq && !requesterUid.empty()) {
            int tD = 0, tS = 0, tId = 0;
            string tDN, tSN, tN;
            if (manager.findTeacherByUid(requesterUid, tD, tDN, tS, tSN, tId, tN)) {
                isTeacherReq = true;
            }
        }

        if (isTeacherReq && filterDeptId != 0 && filterSemId != 0 &&
            !isTeacherAllowedForDeptSem(manager, requesterUid, filterDeptId, filterSemId)) {
            sendJson(res, errorResponse(
                "Access denied: You do not have permission to view this semester."
            ), 403);
            return;
        }

        json list = json::array();

        for (int i = 0; i < manager.getDepartmentCount(); i++) {
            const Department& dept = manager.getDepartmentAt(i);
            if (filterDeptId != 0 && dept.getDepartmentId() != filterDeptId) continue;

            for (int j = 0; j < 8; j++) {
                const Semester& sem = dept.getSemesterAt(j);
                if (filterSemId != 0 && sem.getSemesterId() != filterSemId) continue;

                if (isTeacherReq && !isTeacherInSemester(sem, requesterUid)) continue;

                for (int k = 0; k < sem.getAssignmentCount(); k++) {
                    const Assignment& a = sem.getAssignmentAt(k);

                    json subs = json::array();
                    for (int s = 0; s < a.getSubmissionCount(); s++) {
                        const Submission& sub = a.getSubmissionAt(s);
                        subs.push_back({
                            {"studentId", sub.getStudentId()},
                            {"studentName", sub.getStudentName()},
                            {"uid", sub.getStudentUid()},
                            {"solutionText", sub.getSolutionText()}
                        });
                    }

                    list.push_back({
                        {"id", a.getAssignmentId()},
                        {"title", a.getTitle()},
                        {"description", a.getDescription()},
                        {"dueDate", a.getDueDate()},
                        {"notesText", a.getNotesText()},
                        {"entryType", normalizeEntryType(a.getEntryType())},
                        {"courseId", a.getCourseId()},
                        {"teacherId", a.getTeacherId()},
                        {"teacherName", a.getTeacherName()},
                        {"departmentId", dept.getDepartmentId()},
                        {"departmentName", dept.getDepartmentName()},
                        {"semesterId", sem.getSemesterId()},
                        {"semesterName", sem.getSemesterName()},
                        {"submissions", subs}
                    });
                }
            }
        }

        sendJson(res, {
            {"success", true},
            {"assignments", list}
        });
    });

    // ---------- Get Departments & Semesters for Teacher / Admin Dropdowns ----------

    server.Get("/api/teacher/departments",
        [&](const httplib::Request& req, httplib::Response& res) {

        if (!isAuthorizedStaffOrAdmin(req, admin, manager)) {
            sendJson(res, errorResponse("Unauthorized access"), 401);
            return;
        }

        string uid = req.has_header("X-User-UID")
            ? req.get_header_value("X-User-UID")
            : req.get_param_value("uid");

        bool isAdminReq = isAdmin(req, admin);

        json departments = json::array();

        for (int i = 0; i < manager.getDepartmentCount(); i++) {
            const Department& dept = manager.getDepartmentAt(i);
            json semesters = json::array();

            for (int j = 0; j < 8; j++) {
                const Semester& sem = dept.getSemesterAt(j);

                if (isAdminReq || isTeacherInSemester(sem, uid)) {
                    semesters.push_back({
                        {"id", sem.getSemesterId()},
                        {"number", sem.getSemesterNumber()},
                        {"name", sem.getSemesterName()}
                    });
                }
            }

            if (isAdminReq || !semesters.empty()) {
                departments.push_back({
                    {"id", dept.getDepartmentId()},
                    {"name", dept.getDepartmentName()},
                    {"semesters", semesters}
                });
            }
        }

        sendJson(res, {
            {"success", true},
            {"departments", departments}
        });
    });

    server.Put(R"(/api/teacher/assignments/(\d+))",
        [&](const httplib::Request& req, httplib::Response& res) {
        try {
            int assignmentId = stoi(req.matches[1]);
            json body = json::parse(req.body);

            string uid = body.value("uid", "");
            if (uid.empty() && req.has_header("X-User-UID")) {
                uid = req.get_header_value("X-User-UID");
            }

            int deptId = body.value("departmentId", 0);
            int semId  = body.value("semesterId", 0);
            int courseId = body.value("courseId", 0);
            string title = body.value("title", "");
            string description = body.value("description", "");
            string dueDate = body.value("dueDate", "");
            bool hasEntryType = body.contains("entryType");
            bool hasNotesText = body.contains("notesText");
            string entryType = normalizeEntryType(body.value("entryType", "assignment"));
            string notesText = body.value("notesText", "");

            bool adminReq = isAdmin(req, admin);
            int foundTeacherId = 0;

            if (!adminReq) {
                int tDept = 0, tSem = 0;
                string tDeptName, tSemName, tName;
                if (!manager.findTeacherByUid(uid, tDept, tDeptName, tSem, tSemName, foundTeacherId, tName)) {
                    sendJson(res, errorResponse("Unauthorized teacher UID"), 401);
                    return;
                }
                if (!isTeacherAllowedForDeptSem(manager, uid, deptId, semId)) {
                    sendJson(res, errorResponse("Access denied for this department/semester"), 403);
                    return;
                }
                int dIdx = manager.findDepartmentIndex(deptId);
                int sIdx = dIdx != -1 ? manager.getDepartmentAt(dIdx).findSemesterIndex(semId) : -1;
                if (dIdx == -1 || sIdx == -1) {
                    sendJson(res, errorResponse("Department or semester not found"), 404);
                    return;
                }
                const Semester& sem = manager.getDepartmentAt(dIdx).getSemesterAt(sIdx);
                int aIdx = sem.findAssignmentIndex(assignmentId);
                if (aIdx == -1) {
                    sendJson(res, errorResponse("Assignment not found"), 404);
                    return;
                }
                if (sem.getAssignmentAt(aIdx).getTeacherId() != foundTeacherId) {
                    sendJson(res, errorResponse("You can only edit your own assignments"), 403);
                    return;
                }
            }

            if (entryType == "note") {
                dueDate = "";
            }

            if (manager.updateAssignment(deptId, semId, assignmentId, courseId, title, description, dueDate)) {
                int dIdx = manager.findDepartmentIndex(deptId);
                if (dIdx != -1) {
                    Department& dept = manager.getDepartmentAt(dIdx);
                    int sIdx = dept.findSemesterIndex(semId);
                    if (sIdx != -1) {
                        Semester& sem = dept.getSemesterAt(sIdx);
                        int aIdx = sem.findAssignmentIndex(assignmentId);
                        if (aIdx != -1) {
                            Assignment& target = const_cast<Assignment&>(sem.getAssignmentAt(aIdx));
if (hasEntryType) {
    target.setEntryType(entryType);
}
if (hasNotesText) {
    target.setNotesText(notesText);
}
if (normalizeEntryType(target.getEntryType()) == "note") {
    target.setDueDate("");
}

                        }
                    }
                }
                sendJson(res, {{"success", true}, {"message", "Assignment updated successfully"}});
            } else {
                sendJson(res, errorResponse("Assignment could not be updated"), 400);
            }
        } catch (...) {
            sendJson(res, errorResponse("Invalid request or JSON"), 400);
        }
    });

    server.Delete(R"(/api/teacher/assignments/(\d+))",
        [&](const httplib::Request& req, httplib::Response& res) {
        int deptId = 0, semId = 0;
        if (!parseIntParam(req, "departmentId", deptId) ||
            !parseIntParam(req, "semesterId", semId)) {
            sendJson(res, errorResponse("Invalid departmentId or semesterId"), 400);
            return;
        }

        string uid = req.has_header("X-User-UID")
            ? req.get_header_value("X-User-UID")
            : req.get_param_value("uid");

        try {
            int assignmentId = stoi(req.matches[1]);
            bool adminReq = isAdmin(req, admin);

            if (!adminReq) {
                int tDept = 0, tSem = 0, foundTeacherId = 0;
                string tDeptName, tSemName, tName;
                if (!manager.findTeacherByUid(uid, tDept, tDeptName, tSem, tSemName, foundTeacherId, tName)) {
                    sendJson(res, errorResponse("Unauthorized teacher UID"), 401);
                    return;
                }
                if (!isTeacherAllowedForDeptSem(manager, uid, deptId, semId)) {
                    sendJson(res, errorResponse("Access denied for this department/semester"), 403);
                    return;
                }
                int dIdx = manager.findDepartmentIndex(deptId);
                int sIdx = dIdx != -1 ? manager.getDepartmentAt(dIdx).findSemesterIndex(semId) : -1;
                const Semester& sem = manager.getDepartmentAt(dIdx).getSemesterAt(sIdx);
                int aIdx = sem.findAssignmentIndex(assignmentId);
                if (aIdx == -1) {
                    sendJson(res, errorResponse("Assignment not found"), 404);
                    return;
                }
                if (sem.getAssignmentAt(aIdx).getTeacherId() != foundTeacherId) {
                    sendJson(res, errorResponse("You can only delete your own assignments"), 403);
                    return;
                }
            }

            if (manager.deleteAssignment(deptId, semId, assignmentId)) {
                sendJson(res, {{"success", true}, {"message", "Assignment deleted successfully"}});
            } else {
                sendJson(res, errorResponse("Assignment not found"), 404);
            }
        } catch (...) {
            sendJson(res, errorResponse("Invalid assignment ID"), 400);
        }
    });

    // ---------- Start Server ----------

    cout << "NexoraLMS server running on http://localhost:8080"
         << endl;

    server.listen("0.0.0.0", 8080);

    return 0;
}
