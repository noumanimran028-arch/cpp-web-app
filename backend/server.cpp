#include "httplib.h"
#include <chrono>
#include <iostream>
#include <sstream>
#include <string>
#include <thread>
#include <cstdlib>
using namespace std;

class Person {
private:
    string name;
    string role;
    int attendence;
    string status;
    string grade;

    void calculateMetrics() {
        if (attendence >= 90) {
            status = "Eligible";
            grade = "A+";
        } else if (attendence >= 85) {
            status = "Eligible";
            grade = "A";
        } else if (attendence >= 75) {
            status = "Warning";
            grade = "B";
        } else {
            status = "Short Attendance";
            grade = "C";
        }
    }

public:
    Person(string n, string r, int a)
        : name(n), role(r), attendence(a) {
        calculateMetrics();
    }

    string toJson() const {
        ostringstream out;
        out << R"({"name":")" << name
            << R"(","role":")" << role
            << R"(","attendence":)" << attendence
            << R"(,"status":")" << status
            << R"(","grade":")" << grade << R"("})";
        return out.str();
    }
};

// Simple JSON string value extractor (bina kisi extra library ke)
string getJsonString(const string& body, const string& key) {
    string searchKey = "\"" + key + "\":\"";
    size_t start = body.find(searchKey);
    if (start == string::npos) return "";
    start += searchKey.length();
    size_t end = body.find("\"", start);
    if (end == string::npos) return "";
    return body.substr(start, end - start);
}

// Safe JSON int value extractor
int getJsonInt(const string& body, const string& key) {
    string searchKey = "\"" + key + "\":";
    size_t start = body.find(searchKey);
    if (start == string::npos) return 0;
    start += searchKey.length();
    size_t end = body.find_first_of(",}", start);
    if (end == string::npos) end = body.length();

    string numStr = body.substr(start, end - start);
    try {
        return stoi(numStr);
    } catch (...) {
        return 0;
    }
}

int main() {
    httplib::Server server;

    // CORS headers
    server.set_default_headers({
        {"Access-Control-Allow-Origin", "*"},
        {"Access-Control-Allow-Methods", "GET, POST, OPTIONS"},
        {"Access-Control-Allow-Headers", "Content-Type"}
    });

    server.Options(R"(.*)", [](const httplib::Request&, httplib::Response& res) {
        res.status = 204;
    });

    // Purana GET route (default data ke liye)
    server.Get("/person", [](const httplib::Request&, httplib::Response& res) {
        Person p("Muzammil Ashfaq", "Student of Software Engineering", 100);
        res.set_content(p.toJson(), "application/json");
    });

    // Naya POST route (Form data receive, calculate, aur return karne ke liye)
    server.Post("/person", [](const httplib::Request& req, httplib::Response& res) {
        string name = getJsonString(req.body, "name");
        string role = getJsonString(req.body, "role");
        int attendence = getJsonInt(req.body, "attendence");

        // Agar aap chahte hain ke calculation ke dauran thori der wait ho to uncomment karein:
        // this_thread::sleep_for(chrono::seconds(2));

        Person p(name, role, attendence);
        cout << "Processed & Sent: " << p.toJson() << endl;

        res.set_content(p.toJson(), "application/json");
    });

    const char* portEnv = getenv("PORT");

int port = portEnv ? stoi(portEnv) : 8080;

cout << "C++ Backend running on port: " << port << endl;

if (!server.listen("0.0.0.0", port)) {
    cerr << "Server failed to start!" << endl;
    return 1;
}cout << "C++ Backend running at http://localhost:8080" << endl;
server.listen("localhost", 8080);
}