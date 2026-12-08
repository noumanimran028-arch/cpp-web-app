
import {
    ArrowRight,
    GraduationCap,
    Users,
    Star,
    Globe
} from "lucide-react";

import './Landing.css';

const Con = "Welcome to our University Learning Management System.";

const ab = " A centralized digital platform designed to simplify academic management and enhance the learning experience for students, faculty, and administrators. Access your courses, track attendance, manage assignments, view academic progress, and stay connected with your university-all in one place.";

const text = [
    {
        p1: "Smart Learning • Brighter Future",
        h1: Con,
        p2: ab,
        courses: 100,
        stud: 5000,
        success: 89,
        rank: 150,
        easy: "Get your courses anytime, anywhere.",
        track: "Monitor your academic performance.",
        stay: "Communicate with faculty and peers.",
        secure: "Your data is always safe with us."
    }
];

console.log(text);

function Landing() {
    return (
        <div>

            {text.map((t) => {
                return (

                    <div className="main-container">

                        <div className="cont">

                            <div className="box">
                                <div className="l">
                                    <p>{t.p1}</p>
                                </div>

                                <h2>{t.h1}</h2>
                                <p>{t.p2}</p>

                                <div className="btPar">
                                    <button className="btn1">
                                        Apply Now <ArrowRight size={17} />
                                    </button>

                                    <button className="btn1">
                                        See Our Journey
                                    </button>
                                </div>
                            </div>

                            <div className="box">
                                <img className="imag1"
                                    src="https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQEXXIuL3e312VJvyrhpZfQaIGkktI15dcDwCmD-eJQw7eHR5apvZnZ1tfB&s=10"
                                    alt="university image"
                                />
                            </div>

                        </div>

                        <div className="parent">

                            <div className="cont2">

                                <div className="stat-item">
                                    <GraduationCap className="stat-icon" />
                                    <div>
                                        <h3>{t.courses}+</h3>
                                        <p>Courses</p>
                                    </div>
                                </div>

                                <div className="stat-item">
                                    <Users className="stat-icon" />
                                    <div>
                                        <h3>{t.stud}+</h3>
                                        <p>Students</p>
                                    </div>
                                </div>

                                <div className="stat-item">
                                    <Star className="stat-icon" />
                                    <div>
                                        <h3>{t.success}%</h3>
                                        <p>Success Rate</p>
                                    </div>
                                </div>

                                <div className="stat-item">
                                    <Globe className="stat-icon" />
                                    <div>
                                        <h3>{t.rank}</h3>
                                        <p>World Rank</p>
                                    </div>
                                </div>

                            </div>

                            <div className="cont3">
                                <div className="g">
                                    <h3>Easy Access</h3>
                                    <p>{t.easy}</p>
                                </div>

                                <div className="g">
                                    <h3>Track Progress</h3>
                                    <p>{t.track}</p>
                                </div>

                                <div className="g">
                                    <h3>Stay Connected</h3>
                                    <p>{t.stay}</p>
                                </div>

                                <div className="g">
                                    <h3>Secure & Reliable</h3>
                                    <p>{t.secure}</p>
                                </div>
                            </div>

                        </div>

                    </div>

                )
            })}
        <About />
        </div>
    )
}

import "./About.css";

function About() {
    return (
        <div>
            <img className="about-hero-img" src="https://images.openai.com/static-rsc-4/ASQRyvKgnBq4AviKpeZFtmKFgft3cOtP17N2oHn-11K7ofK4Y6kxfpgG4JpnWWQ-vv0v7zNuc60q0-Md-q2U4f2QJ7z2cyNYavSmjmYL04wDLZPeGNmXf3ZUhRk95J-60Mx28Fax9zCKMYrv4Ef32oRLD0KLFqsjs8Injh0qM0Pr_kTbO1VmE8VUvm23pvbG?purpose=fullsize" alt="about" />
            <h1>About NexoraLMS</h1>
            <div>
                <h3>Empowering Education Through Technology.</h3>
                <p>NexoraLMS is a modern digital learning management platform designed to transform the way educational institutions manage academic activities.
                    We bring students, teachers, and administrators together in one centralized environment where learning becomes more organized, accessible, and efficient.</p>
                <p>Our platform simplifies academic management by providing easy access to courses, attendance records, assignments, quizzes, examination results, and academic progress — all in one place.</p>
            </div>

            <h1>Who We Are</h1>
            <img className="about-hero-img" src="https://images.openai.com/static-rsc-4/pzU1Zl44L5Hqgcq25XKrgrt3oMm9SpBdN2otSqbOa71CJ2A4AV0GaNdJhPNUmyu6sMMX4O22divo-PnHk0cz8e5aqIq_8RMQ6BoE8jNGrRBdkDvK5FWdInF2LdtrI-QJYZ9bmF9q14rzg7oLKgCHgSXDLkSyrAo7nk71r9f01GM?purpose=inline" alt="about" />
            <p>NexoraLMS represents a new approach to digital education.
                We aim to create a connected academic environment where students can focus on learning, teachers can manage their responsibilities efficiently, and administrators can organize institutional activities with ease.</p><br></br>
            <p>We believe technology should make education simpler, smarter, and more accessible for everyone.</p>

            <div className="about-mv-grid">
                {/* Our Mission */}
                <div>
                    <h2>Our Mission</h2>

                    <div className="about-box">
                        <p><strong>Making Education Accessible</strong></p>
                        <p>
                            Our mission is to simplify academic management through
                            innovative technology, provide students with better
                            learning opportunities, and help educational institutions
                            build an organized digital environment.
                        </p>
                    </div>
                </div>

                <div>
                    <img
                        className="about-side-img"
                        src="https://images.openai.com/static-rsc-4/6Bo_ysyRAfcJbusMHwWDtwZ4z4KxlL0PzGxnt_5PzN_s278PKlEzKnUWkahch9XjgIwJC3wao9KmY95WgOnOU5dNJf5GGAlMTPTtiZmOzgLbrCfYaIFkwE-C9E7ePlhDemQdGM4nQMip9ggviGtMvAooYneMD-jRdL1nTX5bS7h0U-uAwtAQMx6z6LtrPA8S?purpose=inline"
                        alt="Our Mission"
                    />
                </div>

                {/* Our Vision */}
                <div>
                    <h2>Our Vision</h2>

                    <div className="about-box">
                        <p><strong>Building the Future of Learning</strong></p>
                        <p>
                            Our vision is to become a smarter digital education
                            ecosystem where technology, innovation, and collaboration
                            create better academic experiences and prepare students
                            for the challenges of tomorrow.
                        </p>
                    </div>
                </div>

                <div>
                    <img
                        className="about-side-img"
                        src="https://images.openai.com/static-rsc-4/g0mZceip2UkDVyIjtNh8gF5x-h-bh719XngKbpNfN2PY-vf4FEKYfI4tx3tMlO_S-JnKfVFwLh-wMrqlDE1qo92mTMQcbaBuDpDiQIY1RfyApPz8jC61gIzpD43IyxRa1mp6KgSnHiB1haSN1lsUelV_qNZVG8b6Aux-_Zv7ns0HWA1h6mJ5hSh3bMhrDGlB?purpose=fullsize"
                        alt="Our Vision"
                    />
                </div>
            </div>

            <div className="section-spaced">
                <h2>What We Offer</h2>

                <p>Our platform provides essential academic management features:</p>

                <ul>
                    <li>
                        <strong>Course Management:</strong> Access and manage academic courses in one place.
                    </li>

                    <li>
                        <strong>Attendance Tracking:</strong> Monitor student attendance and participation.
                    </li>

                    <li>
                        <strong>Assignment Management:</strong> Upload, submit, and review assignments.
                    </li>

                    <li>
                        <strong>Online Quizzes:</strong> Create and participate in digital assessments.
                    </li>

                    <li>
                        <strong>Academic Results:</strong> View examination marks and performance.
                    </li>

                    <li>
                        <strong>Timetable Management:</strong> Stay updated with class schedules.
                    </li>

                    <li>
                        <strong>Fee & Invoice Management:</strong> Access academic fee records and invoices.
                    </li>

                    <li>
                        <strong>User Management:</strong> Dedicated environments for students, teachers, and administrators.
                    </li>
                </ul>
            </div>

            <div className="section-spaced">
                <h2>Our Core Values</h2>

                <div className="values-grid">
                    {/* Innovation */}
                    <div className="value-card">
                        <h3>Innovation</h3>
                        <p>Embracing modern technology to improve education.</p>
                    </div>

                    {/* Security */}
                    <div className="value-card">
                        <h3>Security</h3>
                        <p>Respecting privacy and protecting academic information.</p>
                    </div>

                    {/* Collaboration */}
                    <div className="value-card">
                        <h3>Collaboration</h3>
                        <p>Connecting students, teachers, and administrators.</p>
                    </div>

                    {/* Excellence */}
                    <div className="value-card">
                        <h3>Excellence</h3>
                        <p>Encouraging continuous learning and academic growth.</p>
                    </div>
                </div>
            </div>

            <div className="section-spaced">
                <h2>Designed for Everyone</h2>

                <div className="audience-list">
                    {/* Students */}
                    <div className="audience-row">
                        <div>
                            <h3>For Students</h3>
                            <p>
                                Access courses, track attendance, submit assignments,
                                attempt quizzes, view results, and monitor academic progress.
                            </p>
                        </div>

                        <img
                            className="audience-img"
                            src="https://images.openai.com/static-rsc-4/wUTUYBVYWCOVUHsVhOXzeH8be1GRnrfLbgVeAedsvil0c_baUNSdpnJ5c74mtZKL4tLxqxR7uRYl5qh8_GbzFI2TKWkkhkTZzS9WMhFm5iI5ZGp99TFQXOfBFErZBeC5do7Wq86zyiUUq03ZvBRKJnEQ7Ccf3g_jg3GN8fAHcxQ?purpose=inline"
                            alt="Students"
                        />
                    </div>

                    {/* Teachers */}
                    <div className="audience-row">
                        <div>
                            <h3>For Teachers</h3>
                            <p>
                                Manage assigned courses, enroll students, upload assignments,
                                conduct quizzes, and publish marks.
                            </p>
                        </div>

                        <img
                            className="audience-img"
                            src="https://images.openai.com/static-rsc-4/r4gq0bB723ypg2YUktDkopUMlapYuQxPvLQO34woMEgXw-m8Is_6ynZzF4-WYqfgGlNzIfuCtVu-LVwzpIyGx3gL4LoxFGHYLsRTjrr_5VRi9I7kMnMrBFlXrVNtwt_1tXUVPsV96MA_cKPP5q-rZnBYxtP6lHpc3BrRzwCwHSU?purpose=inline"
                            alt="Teachers"
                        />
                    </div>

                    {/* Administrators */}
                    <div className="audience-row">
                        <div>
                            <h3>For Administrators</h3>
                            <p>
                                Manage users, courses, academic departments, timetables,
                                fee records, and overall institutional activities.
                            </p>
                        </div>

                        <img
                            className="audience-img"
                            src="https://images.openai.com/static-rsc-4/86d6Qw7PyjF2sXMv98tTNFEOjZYHWmECF3AYJdNj_998Uoyb1UqA3pY79wFqAdEsGOnPRglTHug4LG6w4UEVw_NLFAl3pGDg59bXL7a4c5kMAcyuT-fE3J1K-Y1AQ4pd1VHuF1YSzz0sdCTYDdOkfgciQWo7HytaU2D4b_4d0_Q?purpose=inline"
                            alt="Administrators"
                        />
                    </div>
                </div>
            </div>

            <div className="why-choose">
                <h2>Why Choose NexoraLMS?</h2>

                <div className="choose-grid">
                    <div className="choose-card">
                        <h3>Centralized Platform</h3>
                        <p>One centralized academic platform.</p>
                    </div>

                    <div className="choose-card">
                        <h3>User-Friendly Interface</h3>
                        <p>Simple and user-friendly interface.</p>
                    </div>

                    <div className="choose-card">
                        <h3>Organized Information</h3>
                        <p>Organized academic information.</p>
                    </div>

                    <div className="choose-card">
                        <h3>Learning Resources</h3>
                        <p>Accessible learning resources.</p>
                    </div>

                    <div className="choose-card">
                        <h3>Better Collaboration</h3>
                        <p>Improved communication and collaboration.</p>
                    </div>

                    <div className="choose-card">
                        <h3>Modern Technology</h3>
                        <p>Modern technology-driven experience.</p>
                    </div>
                </div>
            </div>

            <div className="join-future">
                <div className="join-image">
                    <img
                        src="https://images.openai.com/static-rsc-4/0ic6ZiWki_Qk7YQdYy5cFTBkmGpQAI-2-auUeWvImuRUVUaz1_7w8sQurYBZZ7x6OVjTDz5crVP1S6VTbmlma5ux4s-TTRmTBrfGVcTRe1wPS0oZ0LWF5pTg0wWlNTJICQ0BZnTH4hqiPkd51wUciXdAwO0d8PoWwFgNzRovKpE0pw8W1rbnzcRhi_nI2MYO?purpose=fullsize"
                        alt="Future of Education"
                    />
                </div>

                <div className="join-content">
                    <h2>Join the Future of Education</h2>

                    <h3>Learning is evolving. Be part of the change.</h3>

                    <p>
                        Discover a smarter way to manage education, stay connected
                        with your academic community, and make every learning
                        opportunity count.
                    </p>

                    <h3>Start your journey with NexoraLMS today.</h3>

                    <button>Get Started</button>
                </div>
            </div>

            <div className="nexora-logo">
                {"NEXORA".split("").map((letter, index) => (
                    <span key={index} className="nexora-letter">
                        {letter}
                    </span>
                ))}
            </div>
        </div>
    );
}

export default Landing;
