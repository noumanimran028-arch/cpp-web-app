const DEFAULT_API_PORT = 8080;

function resolveApiBase() {
  if (import.meta.env.VITE_API_URL) {
    return String(import.meta.env.VITE_API_URL).replace(/\/+$/, "");
  }
  if (typeof window !== "undefined" && window.location?.hostname) {
    const protocol = window.location.protocol === "https:" ? "https:" : "http:";
    return `${protocol}//${window.location.hostname}:${DEFAULT_API_PORT}`;
  }
  return `http://localhost:${DEFAULT_API_PORT}`;
}

const API_BASE = resolveApiBase();

const normalizeUid = (uid) => String(uid || "").trim();

async function parseJson(res) {
  const data = await res.json().catch(() => ({}));
  if (!res.ok || data.success === false) {
    const msg = data.message || `Request failed (${res.status})`;
    throw new Error(res.status === 401 ? `Unauthorized access: ${msg}` : msg);
  }
  return data;
}

const adminHeaders = (uid) => ({
  "Content-Type": "application/json",
  "X-Admin-UID": normalizeUid(uid),
});

const userHeaders = (uid) => ({
  "Content-Type": "application/json",
  "X-User-UID": normalizeUid(uid),
});

// ---------- Auth & Role Profiles ----------

export const adminLogin = (uid) => {
  const cleanUid = normalizeUid(uid);
  return fetch(`${API_BASE}/api/admin/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ uid: cleanUid }),
  }).then(parseJson);
};

export const getTeacherProfileData = (uid) => {
  const cleanUid = normalizeUid(uid);
  return fetch(`${API_BASE}/api/teacher/me?uid=${encodeURIComponent(cleanUid)}`, {
    headers: userHeaders(cleanUid),
  }).then(parseJson);
};

export const getStudentProfileData = (uid) => {
  const cleanUid = normalizeUid(uid);
  return fetch(`${API_BASE}/api/student/me?uid=${encodeURIComponent(cleanUid)}`, {
    headers: userHeaders(cleanUid),
  }).then(parseJson);
};

// ---------- Read (Admin) ----------

export const getDepartments = (uid) =>
  fetch(`${API_BASE}/api/departments`, {
    headers: adminHeaders(uid),
  }).then(parseJson);

export const getStudents = (uid) =>
  fetch(`${API_BASE}/api/students`, {
    headers: adminHeaders(uid),
  }).then(parseJson);

export const getTeachers = (uid) =>
  fetch(`${API_BASE}/api/teachers`, {
    headers: adminHeaders(uid),
  }).then(parseJson);

export const getCourses = (uid) =>
  fetch(`${API_BASE}/api/courses`, {
    headers: adminHeaders(uid),
  }).then(parseJson);

// ---------- Create (Admin) ----------

export const addDepartment = (uid, body) =>
  fetch(`${API_BASE}/api/departments`, {
    method: "POST",
    headers: adminHeaders(uid),
    body: JSON.stringify(body),
  }).then(parseJson);

export const addStudent = (uid, body) =>
  fetch(`${API_BASE}/api/students`, {
    method: "POST",
    headers: adminHeaders(uid),
    body: JSON.stringify({ ...body, uid: normalizeUid(body?.uid) }),
  }).then(parseJson);

export const addTeacher = (uid, body) =>
  fetch(`${API_BASE}/api/teachers`, {
    method: "POST",
    headers: adminHeaders(uid),
    body: JSON.stringify({ ...body, uid: normalizeUid(body?.uid) }),
  }).then(parseJson);

export const addCourse = (uid, body) =>
  fetch(`${API_BASE}/api/courses`, {
    method: "POST",
    headers: adminHeaders(uid),
    body: JSON.stringify(body),
  }).then(parseJson);

export const assignTeacher = (uid, body) =>
  fetch(`${API_BASE}/api/assign-teacher`, {
    method: "POST",
    headers: adminHeaders(uid),
    body: JSON.stringify(body),
  }).then(parseJson);

// ---------- Update (Admin) ----------

export const updateStudent = (uid, id, body) =>
  fetch(`${API_BASE}/api/students/${id}`, {
    method: "PUT",
    headers: adminHeaders(uid),
    body: JSON.stringify({ ...body, uid: normalizeUid(body?.uid) }),
  }).then(parseJson);

export const updateTeacher = (uid, id, body) =>
  fetch(`${API_BASE}/api/teachers/${id}`, {
    method: "PUT",
    headers: adminHeaders(uid),
    body: JSON.stringify({ ...body, uid: normalizeUid(body?.uid) }),
  }).then(parseJson);

export const updateCourse = (uid, id, body) =>
  fetch(`${API_BASE}/api/courses/${id}`, {
    method: "PUT",
    headers: adminHeaders(uid),
    body: JSON.stringify(body),
  }).then(parseJson);

// ---------- Delete (Admin) ----------

export const deleteStudent = (uid, id, { departmentId, semesterId }) =>
  fetch(
    `${API_BASE}/api/students/${id}?departmentId=${departmentId}&semesterId=${semesterId}`,
    { method: "DELETE", headers: adminHeaders(uid) }
  ).then(parseJson);

export const deleteTeacher = (uid, id, { departmentId, semesterId }) =>
  fetch(
    `${API_BASE}/api/teachers/${id}?departmentId=${departmentId}&semesterId=${semesterId}`,
    { method: "DELETE", headers: adminHeaders(uid) }
  ).then(parseJson);

export const deleteCourse = (uid, id, { departmentId, semesterId }) =>
  fetch(
    `${API_BASE}/api/courses/${id}?departmentId=${departmentId}&semesterId=${semesterId}`,
    { method: "DELETE", headers: adminHeaders(uid) }
  ).then(parseJson);

// ---------- Assignments & Dropdowns ----------

export const getAssignments = (uid, { departmentId, semesterId } = {}) => {
  const cleanUid = normalizeUid(uid);
  const params = new URLSearchParams();
  if (departmentId) params.set("departmentId", departmentId);
  if (semesterId) params.set("semesterId", semesterId);
  if (cleanUid) params.set("uid", cleanUid);

  const query = params.toString() ? `?${params.toString()}` : "";
  return fetch(`${API_BASE}/api/assignments${query}`, {
    headers: userHeaders(cleanUid),
  }).then(parseJson);
};

export const getTeacherDepartments = (uid) => {
  const cleanUid = normalizeUid(uid);
  return fetch(`${API_BASE}/api/teacher/departments?uid=${encodeURIComponent(cleanUid)}`, {
    headers: userHeaders(cleanUid),
  }).then(parseJson);
};

export const uploadAssignment = (uid, body) => {
  const cleanUid = normalizeUid(uid);
  return fetch(`${API_BASE}/api/teacher/assignments`, {
    method: "POST",
    headers: userHeaders(cleanUid),
    body: JSON.stringify({ uid: cleanUid, ...body }),
  }).then(parseJson);
};

export const submitAssignmentSolution = (uid, body) => {
  const cleanUid = normalizeUid(uid);
  return fetch(`${API_BASE}/api/student/assignments/submit`, {
    method: "POST",
    headers: userHeaders(cleanUid),
    body: JSON.stringify({ uid: cleanUid, ...body }),
  }).then(parseJson);
};

export const updateAssignment = (uid, assignmentId, body) => {
  const cleanUid = normalizeUid(uid);
  return fetch(`${API_BASE}/api/teacher/assignments/${assignmentId}`, {
    method: "PUT",
    headers: userHeaders(cleanUid),
    body: JSON.stringify({ uid: cleanUid, ...body }),
  }).then(parseJson);
};

export const deleteAssignment = (uid, assignmentId, { departmentId, semesterId }) => {
  const cleanUid = normalizeUid(uid);
  return fetch(
    `${API_BASE}/api/teacher/assignments/${assignmentId}?departmentId=${departmentId}&semesterId=${semesterId}&uid=${encodeURIComponent(cleanUid)}`,
    { method: "DELETE", headers: userHeaders(cleanUid) }
  ).then(parseJson);
};

export const getUsers = async (uid) => {
  const [teachersRes, studentsRes] = await Promise.all([
    getTeachers(uid).catch(() => ({ teachers: [] })),
    getStudents(uid).catch(() => ({ students: [] })),
  ]);

  const teachers = (teachersRes.teachers || []).map((t) => ({
    ...t,
    role: "Teacher",
  }));
  const students = (studentsRes.students || []).map((s) => ({
    ...s,
    role: "Student",
  }));

  return { users: [...teachers, ...students] };
};
