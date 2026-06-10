# WebForge Student Portal

A functional student portal with a vanilla frontend, JavaScript backend, and Supabase database.

## Setup

1. Create a Supabase project.
2. Run the SQL in `supabase/schema.sql` in the Supabase SQL editor.
3. Copy `.env.example` to `.env` and fill in:
   - `SUPABASE_URL`
   - `SUPABASE_SERVICE_ROLE_KEY`
4. Install dependencies:

```bash
npm install
```

5. Start the backend:

```bash
npm run dev
```

6. Open `http://localhost:3000`.

## Local Tooling

If Node is not installed system-wide, this workspace can use the local Node binary installed under `.tools`:

```bash
export PATH="$PWD/.tools/node-v24.15.0-linux-x64/bin:$PATH"
```

Then run:

```bash
npm install
npm run supabase -- --version
```

To upload the schema after logging in and linking a Supabase project:

```bash
npm run supabase -- login
npm run supabase -- link --project-ref your-project-ref
npm run db:upload
```

## Notes

The service role key is used only by the Node backend. Do not paste it into the browser frontend.

The student registration data you provided is stored in:

- `backend/studentRegistrations.js` for backend seeding when the table is empty.
- `supabase/schema.sql` as an `insert ... on conflict` seed block for Supabase setup.

The portal exposes those records through `GET /api/registrations` and shows them in the Students section.

## Portal Sections

- Student Portal: dashboard, announcements, courses, assignments, schedule, resources, grades, students, and profile.
- Admin Center: publish information to students/staff, upload results, and review recent posts/results.
- Staff Portal: view staff profiles, read staff information, and send course updates to students or staff.

Admin and staff actions use these backend routes:

- `POST /api/admin/information`
- `POST /api/admin/results`
- `POST /api/staff/updates`
