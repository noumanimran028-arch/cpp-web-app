#ifndef FINDROLES_H
#define FINDROLES_H

#include <string>
#include <nlohmann/json.hpp>
#include "Department.h"

class FindRoles {
private:
    const Admin& admin;

    bool findStudentByUid(const std::string& uid, nlohmann::json& result) const {
        for (int i = 0; i < admin.getDepartmentCount(); i++) {
            Department dept = admin.getDepartmentAt(i);
            for (int j = 0; j < 8; j++) {
                Semester sem = dept.getSemesterAt(j);
                for (int k = 0; k < sem.getStudentCount(); k++) {
                    Student st = sem.getStudentAt(k);
                    if (st.getFirebaseUid().empty() || st.getFirebaseUid() != uid) {
                        continue;
                    }

                    nlohmann::json coursesJson = nlohmann::json::array();
                    for (int c = 0; c < sem.getCourseCount(); c++) {
                        Course course = sem.getCourseAt(c);
                        coursesJson.push_back({
                            {"courseId", course.getCourseId()},
                            {"courseName", course.getCourseName()},
                            {"assignedTeacherId", course.getAssignedTeacherId()},
                            {"assignedTeacherName", course.getAssignedTeacherName()}
                        });
                    }

                    result = {
                        {"recordType", "student"},
                        {"studentId", st.getStudentId()},
                        {"studentName", st.getStudentName()},
                        {"role", st.getRole()},
                        {"firebaseUid", st.getFirebaseUid()},
                        {"departmentId", dept.getDepartmentId()},
                        {"departmentName", dept.getDepartmentName()},
                        {"semesterId", sem.getSemesterId()},
                        {"semesterNumber", sem.getSemesterNumber()},
                        {"semesterName", sem.getSemesterName()},
                        {"courses", coursesJson}
                    };
                    return true;
                }
            }
        }
        return false;
    }

    bool findTeacherByUid(const std::string& uid, nlohmann::json& result) const {
        for (int i = 0; i < admin.getDepartmentCount(); i++) {
            Department dept = admin.getDepartmentAt(i);
            for (int j = 0; j < 8; j++) {
                Semester sem = dept.getSemesterAt(j);
                for (int k = 0; k < sem.getTeacherCount(); k++) {
                    Teacher t = sem.getTeacherAt(k);
                    if (t.getFirebaseUid().empty() || t.getFirebaseUid() != uid) {
                        continue;
                    }

                    nlohmann::json assignedCourses = nlohmann::json::array();
                    for (int c = 0; c < sem.getCourseCount(); c++) {
                        Course course = sem.getCourseAt(c);
                        if (course.getAssignedTeacherId() == t.getTeacherId()) {
                            assignedCourses.push_back({
                                {"courseId", course.getCourseId()},
                                {"courseName", course.getCourseName()},
                                {"semesterId", sem.getSemesterId()},
                                {"semesterName", sem.getSemesterName()},
                                {"departmentId", dept.getDepartmentId()},
                                {"departmentName", dept.getDepartmentName()}
                            });
                        }
                    }

                    result = {
                        {"recordType", "teacher"},
                        {"teacherId", t.getTeacherId()},
                        {"teacherName", t.getTeacherName()},
                        {"role", "Teacher"},
                        {"firebaseUid", t.getFirebaseUid()},
                        {"departmentId", dept.getDepartmentId()},
                        {"departmentName", dept.getDepartmentName()},
                        {"semesterId", sem.getSemesterId()},
                        {"semesterNumber", sem.getSemesterNumber()},
                        {"semesterName", sem.getSemesterName()},
                        {"assignedCourses", assignedCourses}
                    };
                    return true;
                }
            }
        }
        return false;
    }

public:
    explicit FindRoles(const Admin& adminRef) : admin(adminRef) {}

    bool findByUid(const std::string& uid, nlohmann::json& result) const {
        if (findStudentByUid(uid, result)) {
            return true;
        }
        return findTeacherByUid(uid, result);
    }
};

#endif