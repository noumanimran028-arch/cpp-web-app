import { useEffect, useState, useCallback, useMemo } from "react";
import { collection, getDocs } from "firebase/firestore";
import { db } from "./firebaseConfig";
import Spinner from "./Spinner";
import "./AdminRolesPage.css";

export default function AdminRolesPage({ user, onBackToDashboard }) {
    const adminUid = user?.uid || "";
    const [users, setUsers] = useState([]);
    const [search, setSearch] = useState("");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const loadUsers = useCallback(async () => {
        try {
            setLoading(true); setError("");
            const snap = await getDocs(collection(db, "users"));
            const records = snap.docs.map((docSnap) => {
                const data = docSnap.data() || {};
                const normalizedRole = String(data.role || "unknown").trim().toLowerCase();
                return {
                    id: docSnap.id,
                    uid: String(data.uid || docSnap.id).trim(),
                    name: data.name || data.displayName || "Unnamed User",
                    email: data.email || "—",
                    role: normalizedRole
                };
            });
            setUsers(records);
        } catch (err) {
            setError(err?.message || "Failed to load roles from Firestore.");
        } finally { setLoading(false); }
    }, []);

    useEffect(() => { loadUsers(); }, [loadUsers]);

    const { filteredAdmins, filteredTeachers, filteredStudents, filteredOther } = useMemo(() => {
        const q = search.trim().toLowerCase();
        const match = (item) => {
            if (!q) return true;
            const name = String(item?.name || "").toLowerCase();
            const email = String(item?.email || "").toLowerCase();
            const uid = String(item?.uid || item?.id || "").toLowerCase();
            const role = String(item?.role || "").toLowerCase();
            return name.includes(q) || email.includes(q) || uid.includes(q) || role.includes(q);
        };
        const matching = users.filter(match);
        return {
            filteredAdmins: matching.filter((u) => u.role === "admin"),
            filteredTeachers: matching.filter((u) => u.role === "teacher"),
            filteredStudents: matching.filter((u) => u.role === "student"),
            filteredOther: matching.filter((u) => !["admin", "teacher", "student"].includes(u.role))
        };
    }, [users, search]);

    const renderRoleCard = (item, badgeLabel, avatarClass) => {
        const name = item?.name || "Unnamed User";
        const email = item?.email || "—";
        const uid = item?.uid || item?.id || "—";
        return (
            <div key={`${badgeLabel}-${uid}`} className="ar-card">
                <div className="ar-card-top">
                    <div className="ar-card-left">
                        <div className={`ar-avatar ${avatarClass}`}>{name.charAt(0).toUpperCase()}</div>
                        <div>
                            <h4 className="ar-name">{name}</h4>
                            <small className="ar-email">{email}</small>
                        </div>
                    </div>
                    <span className="ar-id-pill">{badgeLabel}</span>
                </div>
                <div className="ar-uid"><strong>UID:</strong> {uid}</div>
            </div>
        );
    };

    if (loading) {
        return (
            <div className="ar-page">
                <Spinner text="Loading roles..." />
            </div>
        );
    }

    return (
        <div className="ar-page nx-page-enter">
            <header className="ar-topbar">
                <div className="ar-brand">
                    <div className="ar-logo">R</div>
                    <div>
                        <span className="ar-kicker">ROLES DIRECTORY</span>
                        <h1 style={{ margin: "2px 0 0", fontSize: "1.3rem" }}>Users &amp; Roles</h1>
                    </div>
                </div>
                <div className="ar-header-actions">
                    <button type="button" className="ar-btn-cancel" onClick={loadUsers} disabled={loading}>
                        {loading ? "Refreshing..." : "Refresh"}
                    </button>
                    {onBackToDashboard && (
                        <button type="button" className="ar-btn-cancel" onClick={onBackToDashboard}>
                            ← Back to Dashboard
                        </button>
                    )}
                </div>
            </header>

            {error && <div className="ar-toast error"><span>!</span><p style={{ margin: 0 }}>{error}</p></div>}

            <section className="ar-panel ar-search-panel">
                <div className="ar-search-row">
                    <div className="ar-field">
                        <label>Search by name, email, role, or UID</label>
                        <input
                            type="text"
                            placeholder="e.g. Ali, ali@nexora.edu, teacher, uid_123..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                    </div>
                    <div className="ar-counts">
                        <span className="ar-id-pill">Admins: {filteredAdmins.length}</span>
                        <span className="ar-id-pill">Teachers: {filteredTeachers.length}</span>
                        <span className="ar-id-pill">Students: {filteredStudents.length}</span>
                    </div>
                </div>
            </section>

            <div className="ar-grid">
                <section className="ar-panel">
                    <div className="ar-panel-header">
                        <div>
                            <span className="ar-section-tag">ROLE: ADMIN</span>
                            <h2>Admins ({filteredAdmins.length})</h2>
                        </div>
                    </div>
                    {filteredAdmins.length ? (
                        <div className="ar-list">
                            {filteredAdmins.map((a) => renderRoleCard(a, "Admin", ""))}
                        </div>
                    ) : (
                        <div className="ar-empty">No admin records found.</div>
                    )}
                </section>

                <section className="ar-panel">
                    <div className="ar-panel-header">
                        <div>
                            <span className="ar-section-tag">ROLE: TEACHER</span>
                            <h2>Teachers ({filteredTeachers.length})</h2>
                        </div>
                    </div>
                    {filteredTeachers.length ? (
                        <div className="ar-list">
                            {filteredTeachers.map((t) => renderRoleCard(t, "Teacher", "gold"))}
                        </div>
                    ) : (
                        <div className="ar-empty">No teacher records found.</div>
                    )}
                </section>

                <section className="ar-panel">
                    <div className="ar-panel-header">
                        <div>
                            <span className="ar-section-tag">ROLE: STUDENT</span>
                            <h2>Students ({filteredStudents.length})</h2>
                        </div>
                    </div>
                    {filteredStudents.length ? (
                        <div className="ar-list">
                            {filteredStudents.map((s) => renderRoleCard(s, "Student", "emerald"))}
                        </div>
                    ) : (
                        <div className="ar-empty">No student records found.</div>
                    )}
                </section>

                {filteredOther.length > 0 && (
                    <section className="ar-panel">
                        <div className="ar-panel-header">
                            <div>
                                <span className="ar-section-tag">ROLE: OTHER / UNSET</span>
                                <h2>Other Users ({filteredOther.length})</h2>
                            </div>
                        </div>
                        <div className="ar-list">
                            {filteredOther.map((u) => renderRoleCard(u, u.role || "Unset", ""))}
                        </div>
                    </section>
                )}
            </div>
        </div>
    );
}