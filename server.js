import "dotenv/config";
import cors from "cors";
import express from "express";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { isSupabaseConfigured, supabase } from "./backend/supabaseClient.js";
import { studentRegistrations } from "./backend/studentRegistrations.js";

const app = express();
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const port = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, "webforgestudentprotal")));

const demoData = {
  profile: {
    name: "Ada Martins",
    id: "WF-2407",
    program: "Frontend Engineering",
    email: "ada.martins@webforge.edu",
    phone: "+234 801 245 7782",
    level: "300 Level"
  },
  announcements: [
    { title: "Project defense timetable released", category: "Academic", body: "Final project defenses begin on Monday. Check your assigned room before 8:00 AM.", date: "2026-05-17" },
    { title: "WebForge demo day", category: "Event", body: "Student teams will present live web products to invited reviewers this Friday.", date: "2026-05-15" },
    { title: "Second installment reminder", category: "Finance", body: "Students with outstanding balances should clear payments before examination clearance.", date: "2026-05-12" }
  ],
  courses: [
    { code: "WFG 301", title: "Advanced HTML and CSS", instructor: "Mrs. Evelyn Okoro", progress: 86, status: "Active" },
    { code: "WFG 318", title: "JavaScript Application Design", instructor: "Mr. Chinedu Nwosu", progress: 72, status: "Active" },
    { code: "WFG 325", title: "UI Systems and Accessibility", instructor: "Dr. Miriam Bello", progress: 64, status: "Active" },
    { code: "WFG 340", title: "Portfolio Studio", instructor: "Engr. Samuel Hart", progress: 58, status: "Workshop" }
  ],
  assignments: [
    { title: "Responsive portal layout", course: "WFG 301", due: "2026-05-20", status: "Pending", priority: "High" },
    { title: "LocalStorage state exercise", course: "WFG 318", due: "2026-05-22", status: "Pending", priority: "Medium" },
    { title: "Accessibility audit report", course: "WFG 325", due: "2026-05-25", status: "Submitted", priority: "Low" },
    { title: "Portfolio case study draft", course: "WFG 340", due: "2026-05-29", status: "Pending", priority: "Medium" }
  ],
  schedule: [
    { day: "Monday", time: "09:00", title: "Advanced HTML and CSS", room: "Lab A" },
    { day: "Tuesday", time: "11:00", title: "JavaScript Application Design", room: "Studio 2" },
    { day: "Wednesday", time: "10:00", title: "UI Systems and Accessibility", room: "Room 204" },
    { day: "Friday", time: "13:00", title: "Portfolio Studio", room: "Innovation Hall" }
  ],
  resources: [
    { title: "Course Handbook", type: "PDF", description: "Academic policies, course outlines, and grading rules." },
    { title: "Code Playground", type: "Tool", description: "Practice snippets for HTML, CSS, and JavaScript tasks." },
    { title: "Student Support", type: "Help", description: "Academic advising, payment support, and technical help desk." }
  ],
  grades: [
    { course: "WFG 301", score: 88, grade: "A", credits: 3, remarks: "Excellent layout execution" },
    { course: "WFG 318", score: 79, grade: "B+", credits: 4, remarks: "Strong application logic" },
    { course: "WFG 325", score: 74, grade: "B", credits: 3, remarks: "Good accessibility coverage" },
    { course: "WFG 340", score: 81, grade: "A-", credits: 2, remarks: "Portfolio is improving" }
  ],
  staffMembers: [
    { name: "Mrs. Evelyn Okoro", role: "Lead Instructor", course: "WFG 301", email: "evelyn.okoro@webforge.edu", phone: "+234 801 111 2301" },
    { name: "Mr. Chinedu Nwosu", role: "JavaScript Instructor", course: "WFG 318", email: "chinedu.nwosu@webforge.edu", phone: "+234 802 222 1944" },
    { name: "Dr. Miriam Bello", role: "Accessibility Reviewer", course: "WFG 325", email: "miriam.bello@webforge.edu", phone: "+234 803 333 5102" }
  ],
  informationPosts: [
    { title: "Orientation for new WebForge cohort", audience: "All", category: "Academic", body: "All students and staff should attend the orientation briefing by 10:00 AM.", date: "2026-06-09" },
    { title: "Staff grading window", audience: "Staff", category: "Results", body: "Staff can upload reviewed scores before the weekly progress report is published.", date: "2026-06-09" }
  ],
  resultUploads: [
    { student_name: "Sharon Samson", student_email: "samshazon@gmail.com", course: "Frontend", score: 82, grade: "A-", remarks: "Strong CSS structure and layout discipline.", uploaded_by: "Admin Office", date: "2026-06-09" },
    { student_name: "Fikayomi Christopher Ojo", student_email: "metacourier1@gmail.com", course: "Full stack", score: 78, grade: "B+", remarks: "Good backend flow; keep improving deployment notes.", uploaded_by: "Admin Office", date: "2026-06-09" }
  ],
  staffUpdates: [
    { staff_name: "Mrs. Evelyn Okoro", course: "WFG 301", audience: "Students", message: "Bring your responsive layout draft to the next lab.", date: "2026-06-09" }
  ]
};
const memoryStudents = new Map();

function unwrap({ data, error }) {
  if (error) {
    const err = new Error(error.message);
    err.status = 500;
    throw err;
  }
  return data;
}

async function ensureStudent(student) {
  const profile = { ...demoData.profile, ...student };
  if (!isSupabaseConfigured) {
    memoryStudents.set(profile.id, profile);
    return profile;
  }

  unwrap(await supabase.from("students").upsert({
    student_id: profile.id,
    name: profile.name,
    program: profile.program,
    email: profile.email,
    phone: profile.phone,
    level: profile.level
  }, { onConflict: "student_id" }));

  const existingAssignments = unwrap(await supabase
    .from("assignments")
    .select("id")
    .eq("student_id", profile.id)
    .limit(1));

  if (existingAssignments.length === 0) {
    await seedStudentRows(profile.id);
  }

  return profile;
}

async function seedStudentRows(studentId) {
  if (!isSupabaseConfigured) return;

  const withStudent = (row) => ({ ...row, student_id: studentId });
  unwrap(await supabase.from("courses").insert(demoData.courses.map(withStudent)));
  unwrap(await supabase.from("announcements").insert(demoData.announcements.map(withStudent)));
  unwrap(await supabase.from("assignments").insert(demoData.assignments.map(withStudent)));
  unwrap(await supabase.from("schedules").insert(demoData.schedule.map(withStudent)));
  unwrap(await supabase.from("resources").insert(demoData.resources.map(withStudent)));
  unwrap(await supabase.from("grades").insert(demoData.grades.map(withStudent)));
}

async function portalPayload(studentId) {
  if (!isSupabaseConfigured) {
    const profile = memoryStudents.get(studentId) || { ...demoData.profile, id: studentId || demoData.profile.id };
    return {
      authenticated: true,
      profile,
      announcements: demoData.announcements.map((item, index) => ({ id: index + 1, ...item })),
      courses: demoData.courses,
      assignments: demoData.assignments.map((item, index) => ({ id: index + 1, ...item })),
      schedule: demoData.schedule,
      resources: demoData.resources,
      grades: demoData.grades,
      registrations: studentRegistrations.map((student, index) => ({ id: index + 1, ...student })),
      staffMembers: demoData.staffMembers.map((item, index) => ({ id: index + 1, ...item })),
      informationPosts: demoData.informationPosts.map((item, index) => ({ id: index + 1, ...item })),
      resultUploads: demoData.resultUploads.map((item, index) => ({ id: index + 1, ...item })),
      staffUpdates: demoData.staffUpdates.map((item, index) => ({ id: index + 1, ...item }))
    };
  }

  const profileRow = unwrap(await supabase.from("students").select("*").eq("student_id", studentId).maybeSingle());
  if (!profileRow) {
    return null;
  }

  const [announcements, courses, assignments, schedule, resources, grades, staffMembers, informationPosts, resultUploads, staffUpdates] = await Promise.all([
    supabase.from("announcements").select("*").eq("student_id", studentId).order("created_at", { ascending: false }),
    supabase.from("courses").select("*").eq("student_id", studentId).order("code"),
    supabase.from("assignments").select("*").eq("student_id", studentId).order("due"),
    supabase.from("schedules").select("*").eq("student_id", studentId).order("id"),
    supabase.from("resources").select("*").eq("student_id", studentId).order("id"),
    supabase.from("grades").select("*").eq("student_id", studentId).order("course"),
    supabase.from("staff_members").select("*").order("name"),
    supabase.from("information_posts").select("*").order("created_at", { ascending: false }),
    supabase.from("result_uploads").select("*").order("created_at", { ascending: false }),
    supabase.from("staff_updates").select("*").order("created_at", { ascending: false })
  ]);

  return {
    authenticated: true,
    profile: {
      name: profileRow.name,
      id: profileRow.student_id,
      program: profileRow.program,
      email: profileRow.email,
      phone: profileRow.phone,
      level: profileRow.level
    },
    announcements: unwrap(announcements).map((row) => ({ id: row.id, title: row.title, category: row.category, body: row.body, date: row.date })),
    courses: unwrap(courses).map(({ code, title, instructor, progress, status }) => ({ code, title, instructor, progress, status })),
    assignments: unwrap(assignments).map(({ id, title, course, due, status, priority }) => ({ id, title, course, due, status, priority })),
    schedule: unwrap(schedule).map(({ day, time, title, room }) => ({ day, time, title, room })),
    resources: unwrap(resources).map(({ title, type, description }) => ({ title, type, description })),
    grades: unwrap(grades).map(({ course, score, grade, credits, remarks }) => ({ course, score, grade, credits, remarks })),
    staffMembers: unwrap(staffMembers),
    informationPosts: unwrap(informationPosts),
    resultUploads: unwrap(resultUploads),
    staffUpdates: unwrap(staffUpdates)
  };
}

async function registrationPayload() {
  if (!isSupabaseConfigured) {
    return studentRegistrations.map((student, index) => ({ id: index + 1, ...student }));
  }

  const existing = unwrap(await supabase.from("student_registrations").select("id").limit(1));
  if (existing.length === 0) {
    unwrap(await supabase.from("student_registrations").upsert(studentRegistrations, { onConflict: "username" }));
  }

  return unwrap(await supabase
    .from("student_registrations")
    .select("*")
    .order("timestamp", { ascending: false }));
}

app.get("/api/health", (_req, res) => {
  res.json({ ok: true, service: "webforge-student-portal", database: isSupabaseConfigured ? "supabase" : "memory" });
});

app.post("/api/login", async (req, res, next) => {
  try {
    const name = String(req.body.name || "").trim();
    const id = String(req.body.id || "").trim();
    if (!name || !id) {
      return res.status(400).json({ error: "Student name and ID are required." });
    }
    await ensureStudent({ name, id });
    res.json(await portalPayload(id));
  } catch (error) {
    next(error);
  }
});

app.get("/api/portal/:studentId", async (req, res, next) => {
  try {
    const payload = await portalPayload(req.params.studentId);
    if (!payload) {
      return res.status(404).json({ error: "Student not found." });
    }
    res.json(payload);
  } catch (error) {
    next(error);
  }
});

app.get("/api/registrations", async (_req, res, next) => {
  try {
    res.json(await registrationPayload());
  } catch (error) {
    next(error);
  }
});

app.put("/api/profile/:studentId", async (req, res, next) => {
  try {
    const profile = {
      student_id: req.params.studentId,
      name: String(req.body.name || "").trim(),
      program: String(req.body.program || "").trim(),
      email: String(req.body.email || "").trim(),
      phone: String(req.body.phone || "").trim(),
      level: String(req.body.level || "").trim()
    };
    if (!profile.name || !profile.program || !profile.email) {
      return res.status(400).json({ error: "Name, program, and email are required." });
    }
    if (!isSupabaseConfigured) {
      memoryStudents.set(req.params.studentId, { id: req.params.studentId, ...profile });
      return res.json(await portalPayload(req.params.studentId));
    }

    unwrap(await supabase.from("students").upsert(profile, { onConflict: "student_id" }));
    res.json(await portalPayload(req.params.studentId));
  } catch (error) {
    next(error);
  }
});

app.post("/api/admin/information", async (req, res, next) => {
  try {
    const title = String(req.body.title || "").trim();
    const body = String(req.body.body || "").trim();
    if (!title || !body) {
      return res.status(400).json({ error: "Information title and message are required." });
    }
    const post = {
      title,
      body,
      audience: req.body.audience || "All",
      category: req.body.category || "General",
      date: new Date().toISOString().slice(0, 10)
    };
    if (!isSupabaseConfigured) {
      demoData.informationPosts.unshift(post);
      return res.json(await portalPayload(demoData.profile.id));
    }

    unwrap(await supabase.from("information_posts").insert(post));
    res.json(await portalPayload(demoData.profile.id));
  } catch (error) {
    next(error);
  }
});

app.post("/api/admin/results", async (req, res, next) => {
  try {
    const studentName = String(req.body.student_name || "").trim();
    const course = String(req.body.course || "").trim();
    const score = Number(req.body.score);
    if (!studentName || !course || Number.isNaN(score)) {
      return res.status(400).json({ error: "Student name, course, and score are required." });
    }
    const result = {
      student_name: studentName,
      student_email: String(req.body.student_email || "").trim(),
      course,
      score,
      grade: String(req.body.grade || "").trim(),
      remarks: String(req.body.remarks || "").trim(),
      uploaded_by: String(req.body.uploaded_by || "Admin Office").trim(),
      date: new Date().toISOString().slice(0, 10)
    };
    if (!isSupabaseConfigured) {
      demoData.resultUploads.unshift(result);
      return res.json(await portalPayload(demoData.profile.id));
    }

    unwrap(await supabase.from("result_uploads").insert(result));
    res.json(await portalPayload(demoData.profile.id));
  } catch (error) {
    next(error);
  }
});

app.post("/api/staff/updates", async (req, res, next) => {
  try {
    const staffName = String(req.body.staff_name || "").trim();
    const message = String(req.body.message || "").trim();
    if (!staffName || !message) {
      return res.status(400).json({ error: "Staff name and update message are required." });
    }
    const update = {
      staff_name: staffName,
      course: String(req.body.course || "General").trim(),
      audience: req.body.audience || "Students",
      message,
      date: new Date().toISOString().slice(0, 10)
    };
    if (!isSupabaseConfigured) {
      demoData.staffUpdates.unshift(update);
      return res.json(await portalPayload(demoData.profile.id));
    }

    unwrap(await supabase.from("staff_updates").insert(update));
    res.json(await portalPayload(demoData.profile.id));
  } catch (error) {
    next(error);
  }
});

app.post("/api/announcements/:studentId", async (req, res, next) => {
  try {
    const title = String(req.body.title || "").trim();
    const body = String(req.body.body || "").trim();
    if (!title || !body) {
      return res.status(400).json({ error: "Announcement title and message are required." });
    }
    if (!isSupabaseConfigured) {
      demoData.announcements.unshift({
        title,
        body,
        category: req.body.category || "Academic",
        date: new Date().toISOString().slice(0, 10)
      });
      return res.json(await portalPayload(req.params.studentId));
    }

    unwrap(await supabase.from("announcements").insert({
      student_id: req.params.studentId,
      title,
      body,
      category: req.body.category || "Academic",
      date: new Date().toISOString().slice(0, 10)
    }));
    res.json(await portalPayload(req.params.studentId));
  } catch (error) {
    next(error);
  }
});

app.put("/api/assignments/:studentId/:assignmentId", async (req, res, next) => {
  try {
    const status = req.body.status === "Submitted" ? "Submitted" : "Pending";
    if (!isSupabaseConfigured) {
      const assignment = demoData.assignments[Number(req.params.assignmentId) - 1];
      if (assignment) assignment.status = status;
      return res.json(await portalPayload(req.params.studentId));
    }

    unwrap(await supabase
      .from("assignments")
      .update({ status })
      .eq("student_id", req.params.studentId)
      .eq("id", req.params.assignmentId));
    res.json(await portalPayload(req.params.studentId));
  } catch (error) {
    next(error);
  }
});

app.use((error, _req, res, _next) => {
  console.error(error);
  res.status(error.status || 500).json({ error: error.message || "Server error" });
});

app.listen(port, () => {
  console.log(`WebForge Student Portal running at http://localhost:${port}`);
});
