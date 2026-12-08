/*
#include "httplib.h"
#include "json.hpp"

#include <iostream>
#include <string>

using namespace std;
using json = nlohmann::json;

class Student {

private:
    string name;
    string status;

public:

    // Default Constructor
    Student() {}

    // Parameterized Constructor
    Student(string name, string status)
        : name(name), status(status) {}

    // Convert Object into JSON
    json toJson() const {

        json data;

        data["name"] = name;
        data["status"] = status;

        return data;
    }
};

// Static Array of 100 Student Objects
Student students[100];

int totalStudents = 0;

int main() {

    httplib::Server svr;

    // CORS Settings
    svr.set_default_headers({
        {"Access-Control-Allow-Origin", "*"},
        {"Access-Control-Allow-Methods", "GET, POST, OPTIONS"},
        {"Access-Control-Allow-Headers", "Content-Type"}
    });

    // OPTIONS Request
    svr.Options(".*", [](const httplib::Request& req,
                         httplib::Response& res) {

        res.status = 200;

    });

    // POST Endpoint - Add Student
    svr.Post("/api/student", [](const httplib::Request& req,
                                httplib::Response& res) {

        try {

            // Receive JSON from React
            json data = json::parse(req.body);

            // Extract Values
            string name = data.at("name").get<string>();
            string status = data.at("status").get<string>();

            // Check Array Capacity
            if (totalStudents >= 100) {

                res.status = 400;

                json error;

                error["message"] = "Student limit reached";

                res.set_content(
                    error.dump(),
                    "application/json"
                );

                return;
            }

            // Create Student Object
            students[totalStudents] = Student(name, status);

            // Increase Student Count
            totalStudents++;

            // Print Data in Terminal
            cout << "\nStudent Added Successfully!" << endl;

            cout << "Student Name: " << name << endl;
            cout << "Student Status: " << status << endl;

            cout << "Total Students: "
                 << totalStudents << endl;

            // Send Response to React
            res.set_content(
                students[totalStudents - 1].toJson().dump(),
                "application/json"
            );

        }
        catch (const exception& e) {

            res.status = 400;

            json error;

            error["message"] = e.what();

            res.set_content(
                error.dump(),
                "application/json"
            );

        }

    });

    // GET Endpoint - Get All Students
    svr.Get("/api/students", [](const httplib::Request& req,
                                httplib::Response& res) {

        // Create JSON Array
        json data = json::array();

        // Loop Through All Students
        for (int i = 0; i < totalStudents; i++) {

            data.push_back(students[i].toJson());

        }

        // Send All Students to React
        res.set_content(
            data.dump(),
            "application/json"
        );

    });

    cout << "Server running on http://localhost:8080" << endl;

    // Start Server
    svr.listen("0.0.0.0", 8080);

    return 0;
}
*/
















#include "httplib.h"
#include "json.hpp"

#include <iostream>
#include <string>

using namespace std;
using json = nlohmann::json;

// Student Class
class Student {
    public:
        string uid;
        double obtainedMarks = 0;
        double totalMarks = 0;
        double percent = 0;
    
        json toJson() const {
            return {
                {"uid", uid},
                {"obtainedMarks", obtainedMarks},
                {"totalMarks", totalMarks},
                {"percent", percent}
            };
        }
    };

// Teacher Class
class Teacher {
    public:
        string uid;
        double progressRate = 0;
        string report;
    
        json toJson() const {
            return {
                {"uid", uid},
                {"progressRate", progressRate},
                {"report", report}
            };
        }
    };

// Arrays
Student students[100];
Teacher teachers[10];

int totalStudents = 0;
int totalTeachers = 0;


// Admin Adds Student Marks
void addStudentMarks(const httplib::Request& req,
                     httplib::Response& res) {
    try {
        json data = json::parse(req.body);

        string uid = data.value("uid", "");
        double obtained = data.at("obtainedMarks").get<double>();
        double total = data.at("totalMarks").get<double>();
        
        if (uid.empty() || total <= 0 ||
            obtained < 0 || obtained > total) {
            res.status = 400;
            res.set_content(
                R"({"message":"Invalid student marks"})",
                "application/json"
            );
            return;
        }

        double percent = obtained / total * 100;
        for (int i = 0; i < totalStudents; i++) {
            if (students[i].uid == uid) {
                students[i].obtainedMarks = obtained;
                students[i].totalMarks = total;
                students[i].percent = percent;
                res.set_content(
                    students[i].toJson().dump(),
                    "application/json"
                );
                return;
            }
        }

        if (totalStudents >= 100) {
            res.status = 400;
            res.set_content(
                R"({"message":"Student limit reached"})",
                "application/json"
            );
            return;
        }

        students[totalStudents].uid = uid;
        students[totalStudents].obtainedMarks = obtained;
        students[totalStudents].totalMarks = total;
        students[totalStudents].percent = percent;
        totalStudents++;

        res.set_content(
            students[totalStudents - 1].toJson().dump(),
            "application/json"
        );
    }
    catch (const exception& e) {
        res.status = 400;
        res.set_content(
            R"({"message":"Invalid data"})",
            "application/json"
        );
    }
}


// Student Gets Own Marks
void getStudentMarks(const httplib::Request& req,
                     httplib::Response& res) {
    string uid = req.matches[1];

    for (int i = 0; i < totalStudents; i++) {
        if (students[i].uid == uid) {
            res.set_content(
                students[i].toJson().dump(),
                "application/json"
            );
            return;
        }
    }

    res.status = 404;
    res.set_content(
        R"({"message":"Student marks not found"})",
        "application/json"
    );
}


// Admin Adds Teacher Progress
void addTeacherProgress(const httplib::Request& req,
                        httplib::Response& res) {
    try {
        json data = json::parse(req.body);

        string uid = data.value("uid", "");
        double progress = data.at("progressRate").get<double>();
        string report = data.value("report", "");

        if (uid.empty() || progress < 0 || progress > 100) {
            res.status = 400;
            res.set_content(
                R"({"message":"Invalid teacher progress"})",
                "application/json"
            );
            return;
        }

        for (int i = 0; i < totalTeachers; i++) {
            if (teachers[i].uid == uid) {
                teachers[i].progressRate = progress;
                teachers[i].report = report;

                res.set_content(
                    teachers[i].toJson().dump(),
                    "application/json"
                );
                return;
            }
        }

        if (totalTeachers >= 10) {
            res.status = 400;
            res.set_content(
                R"({"message":"Teacher limit reached"})",
                "application/json"
            );
            return;
        }

        teachers[totalTeachers].uid = uid;
        teachers[totalTeachers].progressRate = progress;
        teachers[totalTeachers].report = report;

        totalTeachers++;

        res.set_content(
            teachers[totalTeachers - 1].toJson().dump(),
            "application/json"
        );
    }
    catch (const exception& e) {
        res.status = 400;
        res.set_content(
            R"({"message":"Invalid data"})",
            "application/json"
        );
    }
}


// Teacher Gets Own Progress
void getTeacherProgress(const httplib::Request& req,
                        httplib::Response& res) {
    string uid = req.matches[1];

    for (int i = 0; i < totalTeachers; i++) {
        if (teachers[i].uid == uid) {
            res.set_content(
                teachers[i].toJson().dump(),
                "application/json"
            );
            return;
        }
    }

    res.status = 404;
    res.set_content(
        R"({"message":"Teacher progress not found"})",
        "application/json"
    );
}


// Main Function
int main() {
    httplib::Server svr;

    svr.set_default_headers({
        {"Access-Control-Allow-Origin", "*"},
        {"Access-Control-Allow-Methods", "GET, POST, OPTIONS"},
        {"Access-Control-Allow-Headers", "Content-Type, Authorization"}
    });

    svr.Options(".*", [](const httplib::Request& req,
                         httplib::Response& res) {
        res.status = 200;
    });

    svr.Post("/api/student/marks", addStudentMarks);
    svr.Get(R"(/api/student/marks/([^/]+))", getStudentMarks);

    svr.Post("/api/teacher/progress", addTeacherProgress);
    svr.Get(R"(/api/teacher/progress/([^/]+))", getTeacherProgress);

    cout << "Server running on port 8080" << endl;

    svr.listen("0.0.0.0", 8080);

    return 0;
}
