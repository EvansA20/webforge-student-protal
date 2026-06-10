create table if not exists public.students (
  student_id text primary key,
  name text not null,
  program text not null default 'Frontend Engineering',
  email text not null default '',
  phone text not null default '',
  level text not null default '300 Level',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.announcements (
  id bigint generated always as identity primary key,
  student_id text not null references public.students(student_id) on delete cascade,
  title text not null,
  category text not null default 'Academic',
  body text not null,
  date date not null default current_date,
  created_at timestamptz not null default now()
);

create table if not exists public.courses (
  id bigint generated always as identity primary key,
  student_id text not null references public.students(student_id) on delete cascade,
  code text not null,
  title text not null,
  instructor text not null,
  progress integer not null default 0 check (progress between 0 and 100),
  status text not null default 'Active'
);

create table if not exists public.assignments (
  id bigint generated always as identity primary key,
  student_id text not null references public.students(student_id) on delete cascade,
  title text not null,
  course text not null,
  due date not null,
  status text not null default 'Pending' check (status in ('Pending', 'Submitted')),
  priority text not null default 'Medium' check (priority in ('Low', 'Medium', 'High'))
);

create table if not exists public.schedules (
  id bigint generated always as identity primary key,
  student_id text not null references public.students(student_id) on delete cascade,
  day text not null,
  time text not null,
  title text not null,
  room text not null
);

create table if not exists public.resources (
  id bigint generated always as identity primary key,
  student_id text not null references public.students(student_id) on delete cascade,
  title text not null,
  type text not null,
  description text not null
);

create table if not exists public.grades (
  id bigint generated always as identity primary key,
  student_id text not null references public.students(student_id) on delete cascade,
  course text not null,
  score integer not null check (score between 0 and 100),
  grade text not null,
  credits integer not null default 1,
  remarks text not null default ''
);

create table if not exists public.student_registrations (
  id bigint generated always as identity primary key,
  timestamp timestamptz not null,
  username text not null unique,
  name text not null,
  is_student boolean not null default true,
  institution_name text not null,
  interested_course text not null,
  whatsapp_number text not null,
  department text not null,
  prior_web_dev_understanding boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.staff_members (
  id bigint generated always as identity primary key,
  name text not null,
  role text not null,
  course text not null,
  email text not null,
  phone text not null default '',
  created_at timestamptz not null default now()
);

create table if not exists public.information_posts (
  id bigint generated always as identity primary key,
  title text not null,
  audience text not null default 'All' check (audience in ('All', 'Students', 'Staff')),
  category text not null default 'General',
  body text not null,
  date date not null default current_date,
  created_at timestamptz not null default now()
);

create table if not exists public.result_uploads (
  id bigint generated always as identity primary key,
  student_name text not null,
  student_email text not null default '',
  course text not null,
  score integer not null check (score between 0 and 100),
  grade text not null default '',
  remarks text not null default '',
  uploaded_by text not null default 'Admin Office',
  date date not null default current_date,
  created_at timestamptz not null default now()
);

create table if not exists public.staff_updates (
  id bigint generated always as identity primary key,
  staff_name text not null,
  course text not null default 'General',
  audience text not null default 'Students' check (audience in ('All', 'Students', 'Staff')),
  message text not null,
  date date not null default current_date,
  created_at timestamptz not null default now()
);

alter table public.students enable row level security;
alter table public.announcements enable row level security;
alter table public.courses enable row level security;
alter table public.assignments enable row level security;
alter table public.schedules enable row level security;
alter table public.resources enable row level security;
alter table public.grades enable row level security;
alter table public.student_registrations enable row level security;
alter table public.staff_members enable row level security;
alter table public.information_posts enable row level security;
alter table public.result_uploads enable row level security;
alter table public.staff_updates enable row level security;

grant all on table public.students to service_role;
grant all on table public.announcements to service_role;
grant all on table public.courses to service_role;
grant all on table public.assignments to service_role;
grant all on table public.schedules to service_role;
grant all on table public.resources to service_role;
grant all on table public.grades to service_role;
grant all on table public.student_registrations to service_role;
grant all on table public.staff_members to service_role;
grant all on table public.information_posts to service_role;
grant all on table public.result_uploads to service_role;
grant all on table public.staff_updates to service_role;
grant usage, select on all sequences in schema public to service_role;

insert into public.staff_members (name, role, course, email, phone)
values
  ('Mrs. Evelyn Okoro', 'Lead Instructor', 'WFG 301', 'evelyn.okoro@webforge.edu', '+234 801 111 2301'),
  ('Mr. Chinedu Nwosu', 'JavaScript Instructor', 'WFG 318', 'chinedu.nwosu@webforge.edu', '+234 802 222 1944'),
  ('Dr. Miriam Bello', 'Accessibility Reviewer', 'WFG 325', 'miriam.bello@webforge.edu', '+234 803 333 5102')
on conflict do nothing;

insert into public.information_posts (title, audience, category, body, date)
values
  ('Orientation for new WebForge cohort', 'All', 'Academic', 'All students and staff should attend the orientation briefing by 10:00 AM.', '2026-06-09'),
  ('Staff grading window', 'Staff', 'Results', 'Staff can upload reviewed scores before the weekly progress report is published.', '2026-06-09')
on conflict do nothing;

insert into public.result_uploads (student_name, student_email, course, score, grade, remarks, uploaded_by, date)
values
  ('Sharon Samson', 'samshazon@gmail.com', 'Frontend', 82, 'A-', 'Strong CSS structure and layout discipline.', 'Admin Office', '2026-06-09'),
  ('Fikayomi Christopher Ojo', 'metacourier1@gmail.com', 'Full stack', 78, 'B+', 'Good backend flow; keep improving deployment notes.', 'Admin Office', '2026-06-09')
on conflict do nothing;

insert into public.staff_updates (staff_name, course, audience, message, date)
values
  ('Mrs. Evelyn Okoro', 'WFG 301', 'Students', 'Bring your responsive layout draft to the next lab.', '2026-06-09')
on conflict do nothing;

insert into public.student_registrations
  (timestamp, username, name, is_student, institution_name, interested_course, whatsapp_number, department, prior_web_dev_understanding)
values
  ('2026-02-13T09:31:24+01:00', 'samshazon@gmail.com', 'Sharon Samson', true, 'Ladoke Akintola University of Technology', 'Frontend', '9169315036', 'Cyber security', false),
  ('2026-02-13T10:02:39+01:00', 'metacourier1@gmail.com', 'Fikayomi Christopher Ojo', true, 'Lautech', 'Full stack', '8077549692', 'Cybersecurity science', true),
  ('2026-02-13T10:29:25+01:00', 'ogundarebowofoluwa2007@gmail.com', 'Ogundare Bowofoluwa', true, 'Lautech', 'Full stack', '9063737072', 'Cyber security', false),
  ('2026-02-15T13:33:33+01:00', 'yusuffmuizah@gmail.com', 'Yusuff Muizah', true, 'Ladoke Akintola University Of Technology', 'Full stack', '9129386133', 'Cyber Security Science', true),
  ('2026-02-15T14:24:31+01:00', 'hakeembasit272@gmail.com', 'Akeem Bashit', true, 'Lautech', 'Frontend', '9075903833', 'CSS', false),
  ('2026-02-17T18:13:53+01:00', 'ajanishukuroholamide@gmail.com', 'Ajani Shukuroh', true, 'LAUTECH', 'Full stack', '9068566420', 'Cybersecurity science', true),
  ('2026-02-17T18:15:38+01:00', 'jayeonaayomide@gmail.com', 'Ayomide Jayeona', true, 'Atiba', 'Frontend', '9036518761', 'Computer science', true),
  ('2026-02-17T19:56:58+01:00', 'graceadunola633@gmail.com', 'Adesina Peace', true, 'Lautech', 'Frontend', '8135510780', 'Cyber security', false),
  ('2026-02-18T07:38:42+01:00', 'jacinthjerry@gmail.com', 'Jeremiah Oluwanifemi', true, 'Lautech', 'Full stack', '9162544363', 'CSS', true),
  ('2026-02-18T22:04:41+01:00', 'adeyemiolagunju001@gmail.com', 'Olagunju Adeyemi Samuel', true, 'Ladoke Akintola University of Technology', 'Frontend', '9151066962', 'Cybersecurity', true),
  ('2026-02-18T22:16:13+01:00', 'abdulazizaliyah06@gmail.com', 'Abdulaziz Aliyah Ayomide', true, 'Ladoke Akintola University of Technology', 'Full stack', '8067733494', 'Cyber security science', true),
  ('2026-02-18T23:55:26+01:00', 'adekunleabdulhameed15@gmail.com', 'Adekunle Abdulhameed Ademola', true, 'Lautech', 'Backend', '9160419462', 'Cybersecurity', true),
  ('2026-02-20T10:08:16+01:00', 'testimonyisrael353@gmail.com', 'Olatunji Testimony Israel', true, 'Ladoke akintola university', 'Full stack', '09015037316 / 08165473316', 'Cyber security science', false),
  ('2026-02-20T13:56:03+01:00', 'adebayoismail012@gmail.com', 'Adebayo Ismail', true, 'Ladoke Akintola University of Technology', 'Frontend', '9017124307', 'Cyber Security', true),
  ('2026-02-26T20:07:40+01:00', 'adelolapeter331@gmail.com', 'Peter Adelola Joseph', true, 'Lautech', 'Frontend', '8130877248', 'Animal production and health', false),
  ('2026-05-13T12:50:00+01:00', 'olaitanp72@gmail.com', 'Olaitan Peace Bolade', true, 'Ladoke Akintola University of Technology', 'Full stack', '7049636894', 'Cyber security', false),
  ('2026-05-13T12:59:11+01:00', 'isaacfaramade25@gmail.com', 'FARAMADE ISAAC AYOBAMI', true, 'Lautech', 'Full stack', '8146901061', 'Computer science', false),
  ('2026-05-13T12:59:58+01:00', 'adekunleemmanueltoluwalope@gmail.com', 'Adekunle Emmanuel toluwalope', true, 'LADOKE AKINTOLA UNIVERSITY OF TECHNOLOGY', 'Full stack', '9053410562', 'Cyber security', false),
  ('2026-05-13T13:17:10+01:00', 'aremufavour075@gmail.com', 'AREMU FAVOUR OLUWAPELUMI', true, 'LAUTECH', 'Full stack', '9067682359', 'Computer science', false)
on conflict (username) do update set
  timestamp = excluded.timestamp,
  name = excluded.name,
  is_student = excluded.is_student,
  institution_name = excluded.institution_name,
  interested_course = excluded.interested_course,
  whatsapp_number = excluded.whatsapp_number,
  department = excluded.department,
  prior_web_dev_understanding = excluded.prior_web_dev_understanding;
