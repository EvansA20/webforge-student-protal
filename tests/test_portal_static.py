from pathlib import Path
import unittest


ROOT = Path(__file__).resolve().parents[1]
HTML = ROOT / "webforgestudentprotal" / "index.html"


class WebForgePortalStaticTests(unittest.TestCase):
    def setUp(self):
        self.html = HTML.read_text(encoding="utf-8")

    def test_required_sections_and_interactions_exist(self):
        required = [
            "WebForge Student Portal",
            'id="loginScreen"',
            'id="appShell"',
            'data-view="dashboard"',
            'data-view="announcements"',
            'data-view="courses"',
            'data-view="assignments"',
            'data-view="schedule"',
            'data-view="resources"',
            'data-view="grades"',
            'data-view="students"',
            'data-view="admin"',
            'data-view="staff"',
            'data-view="profile"',
            'id="announcementForm"',
            'id="profileForm"',
            'id="assignmentList"',
            "localStorage",
            "API_BASE",
            "apiFetch",
            "seedPortalData",
            "renderDashboard",
            "toggleAssignment",
            "saveProfile",
            "renderStudents",
            'id="studentDirectory"',
            'id="studentSearch"',
            'id="courseFilter"',
            'id="adminInfoForm"',
            'id="adminResultForm"',
            'id="staffUpdateForm"',
            "renderAdmin",
            "renderStaff",
            '"/api"',
            '"/login"',
            '`/profile/${encodeURIComponent(previousId)}`',
            '`/announcements/${encodeURIComponent(state.profile.id)}`',
            '`/assignments/${encodeURIComponent(state.profile.id)}/${id}`',
            '"/registrations"',
            '"/admin/information"',
            '"/admin/results"',
            '"/staff/updates"',
        ]

        missing = [item for item in required if item not in self.html]
        self.assertEqual(missing, [])

    def test_backend_files_are_wired_for_supabase(self):
        root = ROOT
        server = (root / "server.js").read_text(encoding="utf-8")
        client = (root / "backend" / "supabaseClient.js").read_text(encoding="utf-8")
        registrations = (root / "backend" / "studentRegistrations.js").read_text(encoding="utf-8")
        schema = (root / "supabase" / "schema.sql").read_text(encoding="utf-8")
        package = (root / "package.json").read_text(encoding="utf-8")

        for expected in [
            'import express from "express"',
            'from "./backend/supabaseClient.js"',
            'app.post("/api/login"',
            'app.get("/api/portal/:studentId"',
            'app.put("/api/profile/:studentId"',
            'app.post("/api/announcements/:studentId"',
            'app.put("/api/assignments/:studentId/:assignmentId"',
            'app.get("/api/registrations"',
            'app.post("/api/admin/information"',
            'app.post("/api/admin/results"',
            'app.post("/api/staff/updates"',
        ]:
            self.assertIn(expected, server)

        self.assertIn('createClient', client)
        self.assertIn('isSupabaseConfigured', client)
        self.assertIn('persistSession: false', client)
        self.assertIn('SUPABASE_SERVICE_ROLE_KEY', client)
        self.assertIn('database: isSupabaseConfigured ? "supabase" : "memory"', server)
        self.assertIn('@supabase/supabase-js', package)

        for table in [
            'public.students',
            'public.announcements',
            'public.courses',
            'public.assignments',
            'public.schedules',
            'public.resources',
            'public.grades',
            'public.student_registrations',
            'public.staff_members',
            'public.information_posts',
            'public.result_uploads',
            'public.staff_updates',
        ]:
            self.assertIn(f'create table if not exists {table}', schema)
            self.assertIn(f'alter table {table} enable row level security', schema)

        self.assertIn("studentRegistrations", server)
        self.assertIn("Sharon Samson", registrations)
        self.assertIn("Fikayomi Christopher Ojo", registrations)
        self.assertIn("AREMU FAVOUR OLUWAPELUMI", registrations)


if __name__ == "__main__":
    unittest.main()
