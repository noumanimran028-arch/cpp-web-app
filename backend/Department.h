#ifndef DEPARTMENT_H
#define DEPARTMENT_H

#include <iostream>
#include <string>
#include <stdexcept>
using namespace std;

// ---------- Base Class (Abstract) ----------
class Entity {
protected:
    int id;
    string name;

public:
    Entity() {
        id = 0;
        name = "";
    }

    Entity(int id, string name) {
        this->id = id;
        this->name = name;
    }

    virtual ~Entity() {}

    int getId() const {
        return id;
    }

    string getName() const {
        return name;
    }

    // Pure virtual abstraction contract for mutating identity/name
    virtual void setName(const string& newName) = 0;
    virtual void setId(int newId) = 0;

    virtual void show() const = 0;
};

// ---------- Course Class ----------
class Course : public Entity {
private:
    int assignedTeacherId = 0;
    string assignedTeacherName = "";

public:
    Course() : Entity() {}

    Course(int id, string name) : Entity(id, name) {}

    int getCourseId() const { return getId(); }
    string getCourseName() const { return getName(); }

    void setName(const string& newName) override {
        if (!newName.empty()) {
            name = newName;
        }
    }

    void setId(int newId) override {
        if (newId > 0) {
            id = newId;
        }
    }

    void show() const override {
        cout << "Course ID: " << id << endl;
        cout << "Course Name: " << name << endl;
        if (!assignedTeacherName.empty()) {
            cout << "Assigned Teacher: " << assignedTeacherName
                 << " (ID: " << assignedTeacherId << ")" << endl;
        }
    }

    void showCourse() const {
        show();
    }

    int getAssignedTeacherId() const { return assignedTeacherId; }
    string getAssignedTeacherName() const { return assignedTeacherName; }

    void assignTeacher(int teacherId, const string& teacherName) {
        assignedTeacherId = teacherId;
        assignedTeacherName = teacherName;
    }

    void clearAssignedTeacher() {
        assignedTeacherId = 0;
        assignedTeacherName = "";
    }
};

// ---------- Assignment Submission Class ----------
class Submission {
private:
    int studentId = 0;
    string studentName = "";
    string studentUid = "";
    string solutionText = "";

public:
    Submission() {}

    Submission(int studentId, string studentName, string studentUid, string solutionText)
        : studentId(studentId), studentName(studentName),
          studentUid(studentUid), solutionText(solutionText) {}

    int getStudentId() const { return studentId; }
    string getStudentName() const { return studentName; }
    string getStudentUid() const { return studentUid; }
    string getSolutionText() const { return solutionText; }
    void setSolutionText(const string& text) { solutionText = text; }
};

// ---------- Assignment Class ----------
class Assignment {
    private:
        int id = 0;
        string title = "";
        string description = "";
        string dueDate = "";
        int courseId = 0;
        int teacherId = 0;
        string teacherName = "";
        Submission submissions[100];
        int submissionCount = 0;
        string notesText = "";
        string entryType = "assignment"; // "assignment" | "note"
    
    public:
        Assignment() {}
    
        Assignment(int id, string title, string description, string dueDate,
                   int courseId, int teacherId, string teacherName,
                   string entryType = "assignment", string notesText = "")
            : id(id), title(title), description(description), dueDate(dueDate),
              courseId(courseId), teacherId(teacherId), teacherName(teacherName),
              notesText(notesText) {
            setEntryType(entryType);
        }
    
        int getAssignmentId() const { return id; }
        string getTitle() const { return title; }
        string getDescription() const { return description; }
        string getDueDate() const { return dueDate; }
        int getCourseId() const { return courseId; }
        int getTeacherId() const { return teacherId; }
        string getTeacherName() const { return teacherName; }
    
        int getSubmissionCount() const { return submissionCount; }
    
        const Submission& getSubmissionAt(int index) const {
            if (index < 0 || index >= submissionCount)
                throw out_of_range("Invalid submission index");
            return submissions[index];
        }
    
        void upsertSubmission(int studentId, string studentName,
                              string studentUid, string solutionText) {
            for (int i = 0; i < submissionCount; i++) {
                if ((!studentUid.empty() && submissions[i].getStudentUid() == studentUid) ||
                    submissions[i].getStudentId() == studentId) {
                    submissions[i].setSolutionText(solutionText);
                    return;
                }
            }
            if (submissionCount < 100) {
                submissions[submissionCount] = Submission(
                    studentId, studentName, studentUid, solutionText
                );
                submissionCount++;
            }
        }
    
        // ---------- Assignment (public) ----------
        void setTitle(const string& newTitle) {
            if (!newTitle.empty()) title = newTitle;
        }
        void setDescription(const string& newDesc) {
            description = newDesc;
        }
        void setDueDate(const string& newDueDate) {
            dueDate = newDueDate;
        }
        void setCourseId(int newCourseId) {
            if (newCourseId > 0) courseId = newCourseId;
        }
    
        string getNotesText() const { return notesText; }
        void setNotesText(const string& text) { notesText = text; }
    
        string getEntryType() const {
            return (entryType == "note" || entryType == "notes") ? "note" : "assignment";
        }
        void setEntryType(const string& type) {
            entryType = (type == "note" || type == "notes") ? "note" : "assignment";
        }
        bool isNote() const {
            return getEntryType() == "note";
        }
    
        void updateDetails(int newCourseId, const string& newTitle,
                           const string& newDescription, const string& newDueDate,
                           const string& newNotesText) {
            if (newCourseId > 0) courseId = newCourseId;
            if (!newTitle.empty()) title = newTitle;
            description = newDescription;
            dueDate = newDueDate;
            notesText = newNotesText;
        }
    
        void updateDetails(int newCourseId, const string& newTitle,
                           const string& newDescription, const string& newDueDate,
                           const string& newNotesText, const string& newEntryType) {
            updateDetails(newCourseId, newTitle, newDescription, newDueDate, newNotesText);
            setEntryType(newEntryType);
        }
    };
    

// ---------- Student Class ----------
class Student : public Entity {
private:
    string role = "Student";
    string firebaseUid = "";

public:
    Student() : Entity() {
        role = "Student";
    }

    Student(int id, string name, string role = "Student", string uid = "")
        : Entity(id, name), firebaseUid(uid) {
        this->role = role.empty() ? "Student" : role;
    }

    int getStudentId() const { return getId(); }
    string getStudentName() const { return getName(); }
    string getRole() const { return role; }
    string getFirebaseUid() const { return firebaseUid; }

    void setName(const string& newName) override {
        if (!newName.empty()) {
            name = newName;
        }
    }

    void setId(int newId) override {
        if (newId > 0) {
            id = newId;
        }
    }

    void setRole(const string& newRole) {
        role = newRole.empty() ? "Student" : newRole;
    }
    void setFirebaseUid(const string& uid) { firebaseUid = uid; }

    void show() const override {
        cout << "Student ID: " << id
             << " | Role: " << role
             << " | Name: " << name;
        if (!firebaseUid.empty()) {
            cout << " | UID: " << firebaseUid;
        }
        cout << endl;
    }

    void showStudent() const {
        show();
    }
};

// ---------- Teacher Class ----------
class Teacher : public Entity {
private:
    string firebaseUid = "";

public:
    Teacher() : Entity() {}

    Teacher(int id, string name, string uid = "")
        : Entity(id, name), firebaseUid(uid) {}

    int getTeacherId() const { return getId(); }
    string getTeacherName() const { return getName(); }
    string getFirebaseUid() const { return firebaseUid; }

    void setName(const string& newName) override {
        if (!newName.empty()) {
            name = newName;
        }
    }

    void setId(int newId) override {
        if (newId > 0) {
            id = newId;
        }
    }

    void setFirebaseUid(const string& uid) { firebaseUid = uid; }

    void show() const override {
        cout << "Teacher ID: " << id
             << " | Name: " << name;
        if (!firebaseUid.empty()) {
            cout << " | UID: " << firebaseUid;
        }
        cout << endl;
    }

    void showTeacher() const {
        show();
    }
};

// ---------- Semester Class ----------
class Semester : public Entity {
private:
    int semesterNumber = 0;
    Student students[100];
    int studentCount = 0;
    Course courses[8];
    int courseCount = 0;
    Teacher teachers[50];
    int teacherCount = 0;
    Assignment assignments[50];
    int assignmentCount = 0;

public:
    Semester() : Entity() {}

    Semester(int id, int number, string name) : Entity(id, name) {
        semesterNumber = number;
    }

    int getSemesterId() const { return getId(); }
    int getSemesterNumber() const { return semesterNumber; }
    string getSemesterName() const { return getName(); }
    int getStudentCount() const { return studentCount; }
    int getCourseCount() const { return courseCount; }
    int getTeacherCount() const { return teacherCount; }

    void setName(const string& newName) override {
        if (!newName.empty()) {
            name = newName;
        }
    }

    void setId(int newId) override {
        if (newId > 0) {
            id = newId;
        }
    }

    Student& getStudentAt(int index) {
        if (index < 0 || index >= studentCount)
            throw out_of_range("Invalid student index");
        return students[index];
    }

    const Student& getStudentAt(int index) const {
        if (index < 0 || index >= studentCount)
            throw out_of_range("Invalid student index");
        return students[index];
    }

    Course& getCourseAt(int index) {
        if (index < 0 || index >= courseCount)
            throw out_of_range("Invalid course index");
        return courses[index];
    }

    const Course& getCourseAt(int index) const {
        if (index < 0 || index >= courseCount)
            throw out_of_range("Invalid course index");
        return courses[index];
    }

    Teacher& getTeacherAt(int index) {
        if (index < 0 || index >= teacherCount)
            throw out_of_range("Invalid teacher index");
        return teachers[index];
    }

    const Teacher& getTeacherAt(int index) const {
        if (index < 0 || index >= teacherCount)
            throw out_of_range("Invalid teacher index");
        return teachers[index];
    }

    int findStudentIndex(int studentId) const {
        for (int i = 0; i < studentCount; i++)
            if (students[i].getStudentId() == studentId) return i;
        return -1;
    }

    int findTeacherIndex(int teacherId) const {
        for (int i = 0; i < teacherCount; i++)
            if (teachers[i].getTeacherId() == teacherId) return i;
        return -1;
    }

    int findCourseIndex(int courseId) const {
        for (int i = 0; i < courseCount; i++)
            if (courses[i].getCourseId() == courseId) return i;
        return -1;
    }

    bool hasStudentId(int id) const {
        return findStudentIndex(id) != -1;
    }

    bool hasTeacherId(int id) const {
        return findTeacherIndex(id) != -1;
    }

    bool hasCourseId(int id) const {
        return findCourseIndex(id) != -1;
    }

    bool hasCourse(int courseId) const {
        return hasCourseId(courseId);
    }

    bool addStudent(int id, string name, string role = "Student",
                    string firebaseUid = "") {
        if (id <= 0 || name.empty() || studentCount >= 100 ||
            hasStudentId(id)) return false;

        students[studentCount] = Student(id, name, role, firebaseUid);
        studentCount++;
        cout << "Student added successfully!" << endl;
        return true;
    }

    bool updateStudentAt(int idx, int newId, const string& newName,
                         const string& role, const string& uid) {
        if (idx < 0 || idx >= studentCount || newId <= 0 || newName.empty()) {
            return false;
        }
        Entity* target = &students[idx];
        target->setId(newId);
        target->setName(newName);
        students[idx].setRole(role);
        students[idx].setFirebaseUid(uid);
        return true;
    }

    bool deleteStudentAt(int idx) {
        if (idx < 0 || idx >= studentCount) return false;
        for (int i = idx; i < studentCount - 1; i++) {
            students[i] = students[i + 1];
        }
        studentCount--;
        return true;
    }

    bool addCourse(int id, string name) {
        if (id <= 0 || name.empty() || courseCount >= 8 ||
            hasCourseId(id)) return false;

        courses[courseCount] = Course(id, name);
        courseCount++;
        cout << "Course added successfully!" << endl;
        return true;
    }

    bool updateCourseAt(int idx, int newId, const string& newName) {
        if (idx < 0 || idx >= courseCount || newId <= 0 || newName.empty()) {
            return false;
        }
        Entity* target = &courses[idx];
        target->setId(newId);
        target->setName(newName);
        return true;
    }

    bool deleteCourseAt(int idx) {
        if (idx < 0 || idx >= courseCount) return false;
        for (int i = idx; i < courseCount - 1; i++) {
            courses[i] = courses[i + 1];
        }
        courseCount--;
        return true;
    }

    bool addTeacher(int id, string name, string firebaseUid = "") {
        if (id <= 0 || name.empty() || teacherCount >= 50 ||
            hasTeacherId(id)) return false;

        teachers[teacherCount] = Teacher(id, name, firebaseUid);
        teacherCount++;
        cout << "Teacher added successfully!" << endl;
        return true;
    }

    bool updateTeacherAt(int idx, int newId, const string& newName,
                         const string& uid) {
        if (idx < 0 || idx >= teacherCount || newId <= 0 || newName.empty()) {
            return false;
        }
        Entity* target = &teachers[idx];
        target->setId(newId);
        target->setName(newName);
        teachers[idx].setFirebaseUid(uid);
        return true;
    }

    bool deleteTeacherAt(int idx) {
        if (idx < 0 || idx >= teacherCount) return false;
        int removedTeacherId = teachers[idx].getTeacherId();

        for (int i = idx; i < teacherCount - 1; i++) {
            teachers[i] = teachers[i + 1];
        }
        teacherCount--;

        for (int i = 0; i < courseCount; i++) {
            if (courses[i].getAssignedTeacherId() == removedTeacherId) {
                courses[i].clearAssignedTeacher();
            }
        }
        return true;
    }

    void show() const override {
        cout << "\nSemester ID: " << id
             << " | Number: " << semesterNumber
             << " | Name: " << name << endl;

        cout << "--- Students ---" << endl;
        for (int i = 0; i < studentCount; i++) {
            const Entity* item = &students[i];
            item->show();
        }

        cout << "\n--- Courses ---" << endl;
        for (int i = 0; i < courseCount; i++) {
            const Entity* item = &courses[i];
            item->show();
        }

        cout << "\n--- Teachers ---" << endl;
        for (int i = 0; i < teacherCount; i++) {
            const Entity* item = &teachers[i];
            item->show();
        }
    }

    void showInfo() const { show(); }

    bool assignTeacherToCourse(int courseId, int teacherId,
                               const string& teacherName) {
        for (int i = 0; i < courseCount; i++) {
            if (courses[i].getCourseId() == courseId) {
                courses[i].assignTeacher(teacherId, teacherName);
                cout << "Assigned Teacher '" << teacherName
                     << "' (ID: " << teacherId << ") to Course '"
                     << courses[i].getCourseName()
                     << "' (ID: " << courseId << ")" << endl;
                return true;
            }
        }
        return false;
    }

    int getTotalSeats() const {
        return sizeof(students) / sizeof(students[0]);
    }

    int getRemainingSeats() const {
        return getTotalSeats() - studentCount;
    }

    int getAssignmentCount() const { return assignmentCount; }

    const Assignment& getAssignmentAt(int index) const {
        if (index < 0 || index >= assignmentCount)
            throw out_of_range("Invalid assignment index");
        return assignments[index];
    }

    bool hasAssignmentId(int assignmentId) const {
        for (int i = 0; i < assignmentCount; i++) {
            if (assignments[i].getAssignmentId() == assignmentId) return true;
        }
        return false;
    }

    bool addAssignment(int assignmentId, string title, string description,
                       string dueDate, int courseId, int teacherId, string teacherName) {
        if (assignmentId <= 0 || title.empty() || assignmentCount >= 50 ||
            hasAssignmentId(assignmentId)) {
            return false;
        }
        assignments[assignmentCount] = Assignment(
            assignmentId, title, description, dueDate, courseId, teacherId, teacherName
        );
        assignmentCount++;
        return true;
    }

    bool submitAssignmentSolution(int assignmentId, int studentId,
                                string studentName, string studentUid,
                                string solutionText) {
        for (int i = 0; i < assignmentCount; i++) {
            if (assignments[i].getAssignmentId() == assignmentId) {
                assignments[i].upsertSubmission(
                    studentId, studentName, studentUid, solutionText
                );
                return true;
            }
        }
        return false;
    }

    // ---------- Semester (public) ----------
int findAssignmentIndex(int assignmentId) const {
    for (int i = 0; i < assignmentCount; i++) {
        if (assignments[i].getAssignmentId() == assignmentId) return i;
    }
    return -1;
}

bool updateAssignment(int assignmentId, int courseId, const string& title,
                      const string& description, const string& dueDate) {
    int idx = findAssignmentIndex(assignmentId);
    if (idx == -1 || title.empty()) return false;
    assignments[idx].setCourseId(courseId);
    assignments[idx].setTitle(title);
    assignments[idx].setDescription(description);
    assignments[idx].setDueDate(dueDate);
    return true;
}

bool deleteAssignment(int assignmentId) {
    int idx = findAssignmentIndex(assignmentId);
    if (idx == -1) return false;
    for (int i = idx; i < assignmentCount - 1; i++) {
        assignments[i] = assignments[i + 1];
    }
    assignmentCount--;
    return true;
}

};

// ---------- Department Class ----------
class Department : public Entity {
private:
    Semester semesters[8];

public:
    Department() : Entity() {}

    void setName(const string& newName) override {
        if (!newName.empty()) {
            name = newName;
        }
    }

    void setId(int newId) override {
        if (newId > 0) {
            id = newId;
        }
    }

    void setDepartment(int id, string name) {
        this->id = id;
        this->name = name;

        for (int i = 0; i < 8; i++) {
            int semId = id * 100 + (i + 1);
            string semName = "Semester " + to_string(i + 1);
            semesters[i] = Semester(semId, i + 1, semName);
        }
    }

    int getDepartmentId() const { return getId(); }
    string getDepartmentName() const { return getName(); }

    Semester& getSemesterAt(int index) {
        if (index < 0 || index >= 8) {
            throw out_of_range("Invalid semester index");
        }
        return semesters[index];
    }

    const Semester& getSemesterAt(int index) const {
        if (index < 0 || index >= 8) {
            throw out_of_range("Invalid semester index");
        }
        return semesters[index];
    }

    int findSemesterIndex(int id) const {
        for (int i = 0; i < 8; i++) {
            if (semesters[i].getSemesterId() == id) {
                return i;
            }
        }
        return -1;
    }

    bool hasCourseInSemester(int semesterId, int courseId) const {
        int index = findSemesterIndex(semesterId);
        if (index == -1) return false;
        return semesters[index].hasCourse(courseId);
    }

    bool addStudentToSemester(int semesterId, int studentId, string studentName,
                              string role = "Student", string firebaseUid = "") {
        int index = findSemesterIndex(semesterId);
        if (index == -1) return false;
        return semesters[index].addStudent(studentId, studentName, role, firebaseUid);
    }

    bool addTeacherToSemester(int semesterId, int teacherId, string teacherName,
                              string firebaseUid = "") {
        int index = findSemesterIndex(semesterId);
        if (index == -1) return false;
        return semesters[index].addTeacher(teacherId, teacherName, firebaseUid);
    }

    bool addCourseToSemester(int semesterId, int courseId, string courseName) {
        int index = findSemesterIndex(semesterId);
        if (index == -1) return false;
        return semesters[index].addCourse(courseId, courseName);
    }

    bool hasStudentId(int id) const {
        for (int i = 0; i < 8; i++)
            if (semesters[i].hasStudentId(id)) return true;
        return false;
    }

    bool hasTeacherId(int id) const {
        for (int i = 0; i < 8; i++)
            if (semesters[i].hasTeacherId(id)) return true;
        return false;
    }

    bool hasCourseId(int id) const {
        for (int i = 0; i < 8; i++)
            if (semesters[i].hasCourseId(id)) return true;
        return false;
    }

    void show() const override {
        cout << "\nDepartment ID: " << id << endl;
        cout << "Department Name: " << name << endl;
        cout << "\n--- All Semesters ---\n";

        for (int i = 0; i < 8; i++) {
            const Entity* semPtr = &semesters[i];
            semPtr->show();
        }
    }

    void showDepartment() const {
        show();
    }

    bool assignTeacherToCourseInSemester(int semesterId, int courseId,
                                       int teacherId, const string& teacherName) {
        int index = findSemesterIndex(semesterId);
        if (index == -1) return false;
        return semesters[index].assignTeacherToCourse(courseId, teacherId, teacherName);
    }

    bool addAssignmentToSemester(int semesterId, int assignmentId, string title,
                               string description, string dueDate, int courseId,
                               int teacherId, string teacherName) {
        int semIndex = findSemesterIndex(semesterId);
        if (semIndex == -1) return false;
        return semesters[semIndex].addAssignment(
            assignmentId, title, description, dueDate, courseId, teacherId, teacherName
        );
    }

    bool submitAssignmentSolutionInSemester(int semesterId, int assignmentId,
                                          int studentId, string studentName,
                                          string studentUid, string solutionText) {
        int semIndex = findSemesterIndex(semesterId);
        if (semIndex == -1) return false;
        return semesters[semIndex].submitAssignmentSolution(
            assignmentId, studentId, studentName, studentUid, solutionText
        );
    }
};

// ---------- DepartmentManager Class ----------
class DepartmentManager {
private:
    Department departments[10];
    int departmentCount = 0;

public:
    int getDepartmentCount() const {
        return departmentCount;
    }

    Department& getDepartmentAt(int index) {
        if (index < 0 || index >= departmentCount) {
            throw out_of_range("Invalid department index");
        }
        return departments[index];
    }

    const Department& getDepartmentAt(int index) const {
        if (index < 0 || index >= departmentCount) {
            throw out_of_range("Invalid department index");
        }
        return departments[index];
    }

    int findDepartmentIndex(int id) const {
        for (int i = 0; i < departmentCount; i++) {
            if (departments[i].getDepartmentId() == id) {
                return i;
            }
        }
        return -1;
    }

    bool addDepartment(int id, string name) {
        if (id <= 0 || name.empty() || departmentCount >= 10 || findDepartmentIndex(id) != -1) {
            return false;
        }

        departments[departmentCount].setDepartment(id, name);
        departmentCount++;

        cout << "Department added with 8 semesters!" << endl;
        return true;
    }

    bool isStudentIdTaken(int id, int ignoreDeptIdx, int ignoreSemIdx, int ignoreItemIdx) const {
        for (int i = 0; i < departmentCount; i++) {
            for (int j = 0; j < 8; j++) {
                const Semester& sem = departments[i].getSemesterAt(j);
                for (int k = 0; k < sem.getStudentCount(); k++) {
                    if (i == ignoreDeptIdx && j == ignoreSemIdx && k == ignoreItemIdx) continue;
                    if (sem.getStudentAt(k).getStudentId() == id) return true;
                }
            }
        }
        return false;
    }

    bool isTeacherIdTaken(int id, int ignoreDeptIdx, int ignoreSemIdx, int ignoreItemIdx) const {
        for (int i = 0; i < departmentCount; i++) {
            for (int j = 0; j < 8; j++) {
                const Semester& sem = departments[i].getSemesterAt(j);
                for (int k = 0; k < sem.getTeacherCount(); k++) {
                    if (i == ignoreDeptIdx && j == ignoreSemIdx && k == ignoreItemIdx) continue;
                    if (sem.getTeacherAt(k).getTeacherId() == id) return true;
                }
            }
        }
        return false;
    }

    bool isCourseIdTaken(int id, int ignoreDeptIdx, int ignoreSemIdx, int ignoreItemIdx) const {
        for (int i = 0; i < departmentCount; i++) {
            for (int j = 0; j < 8; j++) {
                const Semester& sem = departments[i].getSemesterAt(j);
                for (int k = 0; k < sem.getCourseCount(); k++) {
                    if (i == ignoreDeptIdx && j == ignoreSemIdx && k == ignoreItemIdx) continue;
                    if (sem.getCourseAt(k).getCourseId() == id) return true;
                }
            }
        }
        return false;
    }

    bool locateStudent(int studentId, int deptHint, int semHint,
                       int& dIdx, int& sIdx, int& kIdx) const {
        for (int i = 0; i < departmentCount; i++) {
            if (deptHint && departments[i].getDepartmentId() != deptHint) continue;
            for (int j = 0; j < 8; j++) {
                const Semester& sem = departments[i].getSemesterAt(j);
                if (semHint && sem.getSemesterId() != semHint) continue;
                int k = sem.findStudentIndex(studentId);
                if (k != -1) { dIdx = i; sIdx = j; kIdx = k; return true; }
            }
        }
        return false;
    }

    bool locateTeacher(int teacherId, int deptHint, int semHint,
                       int& dIdx, int& sIdx, int& kIdx) const {
        for (int i = 0; i < departmentCount; i++) {
            if (deptHint && departments[i].getDepartmentId() != deptHint) continue;
            for (int j = 0; j < 8; j++) {
                const Semester& sem = departments[i].getSemesterAt(j);
                if (semHint && sem.getSemesterId() != semHint) continue;
                int k = sem.findTeacherIndex(teacherId);
                if (k != -1) { dIdx = i; sIdx = j; kIdx = k; return true; }
            }
        }
        return false;
    }

    bool locateCourse(int courseId, int deptHint, int semHint,
                      int& dIdx, int& sIdx, int& kIdx) const {
        for (int i = 0; i < departmentCount; i++) {
            if (deptHint && departments[i].getDepartmentId() != deptHint) continue;
            for (int j = 0; j < 8; j++) {
                const Semester& sem = departments[i].getSemesterAt(j);
                if (semHint && sem.getSemesterId() != semHint) continue;
                int k = sem.findCourseIndex(courseId);
                if (k != -1) { dIdx = i; sIdx = j; kIdx = k; return true; }
            }
        }
        return false;
    }

    bool addCourse(int departmentId, int semesterId,
                   int courseId, string courseName) {
        int index = findDepartmentIndex(departmentId);
        if (index == -1 || courseId <= 0) {
            return false;
        }

        for (int i = 0; i < departmentCount; i++) {
            if (departments[i].hasCourseId(courseId)) {
                return false;
            }
        }

        return departments[index].addCourseToSemester(
            semesterId, courseId, courseName
        );
    }

    bool updateCourse(int currentId, int deptHint, int semHint,
                      int newId, const string& newName) {
        int dIdx = -1, sIdx = -1, kIdx = -1;
        if (!locateCourse(currentId, deptHint, semHint, dIdx, sIdx, kIdx)) return false;
        if (isCourseIdTaken(newId, dIdx, sIdx, kIdx)) return false;
        return departments[dIdx].getSemesterAt(sIdx).updateCourseAt(kIdx, newId, newName);
    }

    bool deleteCourse(int currentId, int deptHint, int semHint) {
        int dIdx = -1, sIdx = -1, kIdx = -1;
        if (!locateCourse(currentId, deptHint, semHint, dIdx, sIdx, kIdx)) return false;
        return departments[dIdx].getSemesterAt(sIdx).deleteCourseAt(kIdx);
    }

    bool addTeacher(int departmentId, int semesterId,
                    int teacherId, string teacherName,
                    string firebaseUid = "") {
        int index = findDepartmentIndex(departmentId);
        if (index == -1 || teacherId <= 0) {
            return false;
        }

        for (int i = 0; i < departmentCount; i++) {
            if (departments[i].hasTeacherId(teacherId)) {
                return false;
            }
        }

        return departments[index].addTeacherToSemester(
            semesterId, teacherId, teacherName, firebaseUid
        );
    }

    bool updateTeacher(int currentId, int deptHint, int semHint,
                       int newId, const string& newName, const string& uid) {
        int dIdx = -1, sIdx = -1, kIdx = -1;
        if (!locateTeacher(currentId, deptHint, semHint, dIdx, sIdx, kIdx)) return false;
        if (isTeacherIdTaken(newId, dIdx, sIdx, kIdx)) return false;
        return departments[dIdx].getSemesterAt(sIdx).updateTeacherAt(kIdx, newId, newName, uid);
    }

    bool deleteTeacher(int currentId, int deptHint, int semHint) {
        int dIdx = -1, sIdx = -1, kIdx = -1;
        if (!locateTeacher(currentId, deptHint, semHint, dIdx, sIdx, kIdx)) return false;
        return departments[dIdx].getSemesterAt(sIdx).deleteTeacherAt(kIdx);
    }

    bool addStudent(int departmentId, int semesterId,
                    int studentId, string studentName,
                    string role = "Student",
                    string firebaseUid = "") {
        int index = findDepartmentIndex(departmentId);
        if (index == -1 || studentId <= 0) {
            return false;
        }

        for (int i = 0; i < departmentCount; i++) {
            if (departments[i].hasStudentId(studentId)) {
                return false;
            }
        }

        return departments[index].addStudentToSemester(
            semesterId, studentId, studentName, role, firebaseUid
        );
    }

    bool updateStudent(int currentId, int deptHint, int semHint,
                       int newId, const string& newName,
                       const string& role, const string& uid) {
        int dIdx = -1, sIdx = -1, kIdx = -1;
        if (!locateStudent(currentId, deptHint, semHint, dIdx, sIdx, kIdx)) return false;
        if (isStudentIdTaken(newId, dIdx, sIdx, kIdx)) return false;
        return departments[dIdx].getSemesterAt(sIdx).updateStudentAt(kIdx, newId, newName, role, uid);
    }

    bool deleteStudent(int currentId, int deptHint, int semHint) {
        int dIdx = -1, sIdx = -1, kIdx = -1;
        if (!locateStudent(currentId, deptHint, semHint, dIdx, sIdx, kIdx)) return false;
        return departments[dIdx].getSemesterAt(sIdx).deleteStudentAt(kIdx);
    }

    void showDepartments() const {
        cout << "\n========== ALL DEPARTMENTS ==========\n";
        for (int i = 0; i < departmentCount; i++) {
            const Entity* deptPtr = &departments[i];
            deptPtr->show();
        }
    }

    void showAssignedCoursesSummary() const {
        cout << "\n========== ASSIGNED COURSES BY DEPARTMENT & SEMESTER ==========\n";

        for (int i = 0; i < departmentCount; i++) {
            const Department& dept = departments[i];

            cout << "Department: " << dept.getDepartmentName()
                 << " (ID: " << dept.getDepartmentId() << ")\n";

            for (int j = 0; j < 8; j++) {
                const Semester& sem = dept.getSemesterAt(j);

                if (sem.getCourseCount() > 0) {
                    cout << "  " << sem.getSemesterName()
                         << " (ID: " << sem.getSemesterId() << "): ";

                    for (int k = 0; k < sem.getCourseCount(); k++) {
                        const Course& c = sem.getCourseAt(k);

                        cout << c.getCourseName()
                             << " [ID: " << c.getCourseId() << "]";

                        if (!c.getAssignedTeacherName().empty()) {
                            cout << " -> " << c.getAssignedTeacherName()
                                 << " (ID: " << c.getAssignedTeacherId() << ")";
                        }

                        if (k < sem.getCourseCount() - 1) {
                            cout << ", ";
                        }
                    }

                    cout << "\n";
                }
            }
        }
    }

    bool assignTeacherToCourse(
        int departmentId,
        int semesterId,
        int courseId,
        int teacherId,
        string teacherName = ""
    ) {
        int deptIdx = findDepartmentIndex(departmentId);
        if (deptIdx == -1 || teacherId <= 0 || teacherName.empty()) {
            return false;
        }

        int semIdx = departments[deptIdx].findSemesterIndex(semesterId);
        if (semIdx == -1) {
            return false;
        }

        if (!departments[deptIdx].hasCourseInSemester(semesterId, courseId)) {
            return false;
        }

        Semester& semester = departments[deptIdx].getSemesterAt(semIdx);
        if (!semester.hasTeacherId(teacherId)) {
            if (!departments[deptIdx].addTeacherToSemester(semesterId, teacherId, teacherName)) {
                return false;
            }
        }

        return departments[deptIdx].assignTeacherToCourseInSemester(
            semesterId, courseId, teacherId, teacherName
        );
    }

    bool findTeacherByUid(
        const string& uid,
        int& deptId, string& deptName,
        int& semId, string& semName,
        int& teacherId, string& teacherName
    ) const {
        if (uid.empty()) return false;

        for (int i = 0; i < departmentCount; i++) {
            const Department& dept = departments[i];
            for (int j = 0; j < 8; j++) {
                const Semester& sem = dept.getSemesterAt(j);
                for (int k = 0; k < sem.getTeacherCount(); k++) {
                    const Teacher& t = sem.getTeacherAt(k);
                    if (t.getFirebaseUid() == uid) {
                        deptId = dept.getDepartmentId();
                        deptName = dept.getDepartmentName();
                        semId = sem.getSemesterId();
                        semName = sem.getSemesterName();
                        teacherId = t.getTeacherId();
                        teacherName = t.getTeacherName();
                        return true;
                    }
                }
            }
        }
        return false;
    }

    bool findStudentByUid(
        const string& uid,
        int& deptId, string& deptName,
        int& semId, string& semName, int& semNumber,
        int& studentId, string& studentName, string& role
    ) const {
        if (uid.empty()) return false;

        for (int i = 0; i < departmentCount; i++) {
            const Department& dept = departments[i];
            for (int j = 0; j < 8; j++) {
                const Semester& sem = dept.getSemesterAt(j);
                for (int k = 0; k < sem.getStudentCount(); k++) {
                    const Student& s = sem.getStudentAt(k);
                    if (s.getFirebaseUid() == uid) {
                        deptId = dept.getDepartmentId();
                        deptName = dept.getDepartmentName();
                        semId = sem.getSemesterId();
                        semName = sem.getSemesterName();
                        semNumber = sem.getSemesterNumber();
                        studentId = s.getStudentId();
                        studentName = s.getStudentName();
                        role = s.getRole();
                        return true;
                    }
                }
            }
        }
        return false;
    }

    bool uploadAssignment(int departmentId, int semesterId, int assignmentId,
                          string title, string description, string dueDate,
                          int courseId, int teacherId, string teacherName) {
        int deptIndex = findDepartmentIndex(departmentId);
        if (deptIndex == -1) return false;

        int semIndex = departments[deptIndex].findSemesterIndex(semesterId);
        if (semIndex == -1) return false;

        return departments[deptIndex].addAssignmentToSemester(
            semesterId, assignmentId, title, description, dueDate,
            courseId, teacherId, teacherName
        );
    }

    bool submitAssignmentSolution(int departmentId, int semesterId,
                                int assignmentId, int studentId,
                                string studentName, string studentUid,
                                string solutionText) {
        int deptIndex = findDepartmentIndex(departmentId);
        if (deptIndex == -1) return false;

        int semIndex = departments[deptIndex].findSemesterIndex(semesterId);
        if (semIndex == -1) return false;

        return departments[deptIndex].submitAssignmentSolutionInSemester(
            semesterId, assignmentId, studentId, studentName, studentUid, solutionText
        );
    }

    // ---------- DepartmentManager (public) ----------
bool updateAssignment(int departmentId, int semesterId, int assignmentId,
    int courseId, const string& title,
    const string& description, const string& dueDate) {
int dIdx = findDepartmentIndex(departmentId);
if (dIdx == -1) return false;
int sIdx = departments[dIdx].findSemesterIndex(semesterId);
if (sIdx == -1) return false;
return departments[dIdx].getSemesterAt(sIdx)
.updateAssignment(assignmentId, courseId, title, description, dueDate);
}

bool deleteAssignment(int departmentId, int semesterId, int assignmentId) {
int dIdx = findDepartmentIndex(departmentId);
if (dIdx == -1) return false;
int sIdx = departments[dIdx].findSemesterIndex(semesterId);
if (sIdx == -1) return false;
return departments[dIdx].getSemesterAt(sIdx).deleteAssignment(assignmentId);
}

};

// ---------- Admin Class ----------
class Admin : public Entity {
private:
    DepartmentManager& departmentManager;
    string firebaseUid;

public:
    Admin(DepartmentManager& manager)
        : Entity(), departmentManager(manager), firebaseUid("") {}

    Admin(int id, string name, DepartmentManager& manager, string uid = "")
        : Entity(id, name), departmentManager(manager), firebaseUid(uid) {}

    int getAdminId() const { return getId(); }
    string getAdminName() const { return getName(); }
    int getDepartmentCount() const { return departmentManager.getDepartmentCount(); }
    string getFirebaseUid() const { return firebaseUid; }

    void setName(const string& newName) override {
        if (!newName.empty()) {
            name = newName;
        }
    }

    void setId(int newId) override {
        if (newId > 0) {
            id = newId;
        }
    }

    void setFirebaseUid(const string& uid) { firebaseUid = uid; }

    Department& getDepartmentAt(int index) {
        return departmentManager.getDepartmentAt(index);
    }

    const Department& getDepartmentAt(int index) const {
        return departmentManager.getDepartmentAt(index);
    }

    int findDepartmentIndex(int id) const {
        return departmentManager.findDepartmentIndex(id);
    }

    bool addDepartment(int id, string name) {
        return departmentManager.addDepartment(id, name);
    }

    bool addCourse(int departmentId, int semesterId,
                   int courseId, string courseName) {
        return departmentManager.addCourse(
            departmentId, semesterId, courseId, courseName
        );
    }

    bool updateCourse(int currentId, int deptHint, int semHint,
                      int newId, const string& newName) {
        return departmentManager.updateCourse(
            currentId, deptHint, semHint, newId, newName
        );
    }

    bool deleteCourse(int currentId, int deptHint, int semHint) {
        return departmentManager.deleteCourse(
            currentId, deptHint, semHint
        );
    }

    bool addTeacher(int departmentId, int semesterId,
                    int teacherId, string teacherName,
                    string firebaseUid = "") {
        return departmentManager.addTeacher(
            departmentId, semesterId, teacherId, teacherName, firebaseUid
        );
    }

    bool updateTeacher(int currentId, int deptHint, int semHint,
                       int newId, const string& newName, const string& uid) {
        return departmentManager.updateTeacher(
            currentId, deptHint, semHint, newId, newName, uid
        );
    }

    bool deleteTeacher(int currentId, int deptHint, int semHint) {
        return departmentManager.deleteTeacher(
            currentId, deptHint, semHint
        );
    }

    bool addStudent(int departmentId, int semesterId,
                    int studentId, string studentName,
                    string role = "Student",
                    string firebaseUid = "") {
        return departmentManager.addStudent(
            departmentId, semesterId, studentId, studentName, role, firebaseUid
        );
    }

    bool updateStudent(int currentId, int deptHint, int semHint,
                       int newId, const string& newName,
                       const string& role, const string& uid) {
        return departmentManager.updateStudent(
            currentId, deptHint, semHint, newId, newName, role, uid
        );
    }

    bool deleteStudent(int currentId, int deptHint, int semHint) {
        return departmentManager.deleteStudent(
            currentId, deptHint, semHint
        );
    }

    void show() const override {
        if (id != 0 || !name.empty()) {
            cout << "Admin ID: " << id
                 << " | Admin Name: " << name << endl;
        }
        departmentManager.showDepartments();
    }

    void showDepartments() const {
        show();
    }

    void showAssignedCoursesSummary() const {
        departmentManager.showAssignedCoursesSummary();
    }

    bool assignTeacherToCourse(
        int departmentId,
        int semesterId,
        int courseId,
        int teacherId,
        string teacherName = ""
    ) {
        return departmentManager.assignTeacherToCourse(
            departmentId, semesterId, courseId,
            teacherId, teacherName
        );
    }

    int getSemesterTotalSeats(int departmentIndex, int semesterIndex) const {
        return departmentManager
            .getDepartmentAt(departmentIndex)
            .getSemesterAt(semesterIndex)
            .getTotalSeats();
    }

    int getSemesterAdmittedStudents(int departmentIndex, int semesterIndex) const {
        return departmentManager
            .getDepartmentAt(departmentIndex)
            .getSemesterAt(semesterIndex)
            .getStudentCount();
    }

    int getSemesterRemainingSeats(int departmentIndex, int semesterIndex) const {
        return departmentManager
            .getDepartmentAt(departmentIndex)
            .getSemesterAt(semesterIndex)
            .getRemainingSeats();
    }
};

#endif // DEPARTMENT_H
