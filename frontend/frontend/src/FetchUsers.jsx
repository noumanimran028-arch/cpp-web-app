
import { useState, useEffect } from "react";

import { db } from "./firebase";

import {
    collection,
    getDocs
} from "firebase/firestore";

import "./FetchUsers.css";

function FetchUsers() {

    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // FETCH USERS FROM FIRESTORE
    const fetchUsers = async () => {

        try {

            setLoading(true);
            setError("");

            // Get Users Collection
            const usersRef = collection(db, "users");

            // Fetch All Documents
            const snapshot = await getDocs(usersRef);

            // Convert Documents Into Array
            const usersList = snapshot.docs.map((document) => ({

                uid: document.id,
                ...document.data()

            }));

            // Store Users
            setUsers(usersList);

            console.log("All Users:", usersList);

        }

        catch (err) {

            setError(err.message);

            console.log("Fetch Error:", err);

        }

        finally {

            setLoading(false);

        }
    };

    // CALL FETCH FUNCTION
    useEffect(() => {

        fetchUsers();

    }, []);

    // LOADING
    if (loading) {
        return (
            <div className="fetch-users-page">
                <div className="fetch-users-status">
                    <div className="fetch-users-spinner"></div>
                    <p>Loading Users...</p>
                </div>
            </div>
        );
    }

    // ERROR
    if (error) {
        return (
            <div className="fetch-users-page">
                <div className="fetch-users-status fetch-users-error">
                    <h2>Something Went Wrong</h2>
                    <p>{error}</p>

                    <button
                        className="fetch-users-btn"
                        onClick={fetchUsers}
                    >
                        Try Again
                    </button>
                </div>
            </div>
        );
    }

    // DISPLAY USERS
    return (

        <div className="fetch-users-page">

            <div className="fetch-users-container">

                <div className="fetch-users-heading">
                    <h1>All Registered Users</h1>
                    <p>Manage and view all registered LMS users.</p>
                </div>

                <div className="fetch-users-card">

                    <div className="fetch-users-top">

                        <div>
                            <h2>Users List</h2>
                            <p>Total Registered Users: {users.length}</p>
                        </div>

                        <button
                            className="fetch-users-btn"
                            onClick={fetchUsers}
                        >
                            Refresh Users
                        </button>

                    </div>

                    {users.length === 0 ? (

                        <div className="fetch-users-empty">
                            <h3>No Users Found</h3>
                            <p>There are currently no registered users.</p>
                        </div>

                    ) : (

                        <div className="fetch-users-table-wrapper">

                            <table className="fetch-users-table">

                                <thead>

                                    <tr>
                                        <th>Name</th>
                                        <th>Email</th>
                                        <th>UID</th>
                                        <th>Role</th>
                                    </tr>

                                </thead>

                                <tbody>

                                    {users.map((user) => (

                                        <tr key={user.uid}>

                                            <td>
                                                {user.name || "N/A"}
                                            </td>

                                            <td>
                                                {user.email || "N/A"}
                                            </td>

                                            <td className="fetch-users-uid">
                                                {user.uid}
                                            </td>

                                            <td>
                                                <span className={`fetch-users-role ${user.role || "unknown"}`}>
                                                    {user.role || "Not Assigned"}
                                                </span>
                                            </td>

                                        </tr>

                                    ))}

                                </tbody>

                            </table>

                        </div>

                    )}

                </div>

            </div>

        </div>

    );
}

export default FetchUsers;
