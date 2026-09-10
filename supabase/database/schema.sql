create extension if not exists "pgcrypto";

create table students (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  roll_no text not null unique,
  cnic text,
  contact text,
  email text,
  department text,
  course text,
  course_duration_months integer,
  fee_per_month numeric(10,2),
  registration_fee numeric(10,2),
  admission_date date,
  enrolled_at timestamptz not null default now(),
  status text not null default 'active',        -- active / dropped
  drop_reason text,
  dropped_date date,
  photo_url text,
  fingerprint_id text,
  notes text,                                     -- admin-only, never expose to student
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table courses (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  timing text,
  created_at timestamptz not null default now()
);

create table attendance (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references students(id) on delete cascade,
  status text not null,                           -- present / absent / leave
  "timestamp" timestamptz not null,
  device_id text,
  created_at timestamptz not null default now()
);

create table fees (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references students(id) on delete cascade,
  month text not null,                            -- e.g. '2026-08'
  fee_amount numeric(10,2) not null,
  paid_amount numeric(10,2) not null default 0,
  paid_date date,
  status text not null default 'pending',         -- paid / pending / partial
  fee_type text,
  voucher_no text,
  slip_no text,
  note text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);


create table student_credentials (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null unique references students(id) on delete cascade,
  username text not null unique,
  password_hash text not null,                    -- bcrypt hash, never plain text
  created_at timestamptz not null default now()
);

create table profile_edit_requests (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references students(id) on delete cascade,
  field_name text not null,
  old_value text,
  new_value text not null,
  status text not null default 'pending',         -- pending / approved / rejected
  requested_at timestamptz not null default now(),
  reviewed_at timestamptz
);

create table certificates (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references students(id) on delete cascade,
  course_name text not null,
  certificate_no text not null unique,
  issue_date date not null,
  issued_by text,
  status text not null default 'issued',          -- only 'issued' rows are visible to student
  created_at timestamptz not null default now()
);


insert into students (name, roll_no, contact, email, department, course, course_duration_months, fee_per_month, registration_fee, admission_date, status)
values ('Ali Raza', 'MS-2026-001', '03001234567', 'ali@example.com', 'Web Development', 'React & Node Bootcamp', 6, 5000, 2000, '2026-01-15', 'active');

insert into student_credentials (student_id, username, password_hash)
select id, 'ali.raza', '$2b$10$replaceWithRealBcryptHashDuringDev'
from students where roll_no = 'MS-2026-001';

insert into courses (name, timing) values ('React & Node Bootcamp', 'Mon-Fri 6:00 PM - 8:00 PM');

insert into attendance (student_id, status, "timestamp")
select id, 'present', now() - interval '1 day' from students where roll_no = 'MS-2026-001';

insert into fees (student_id, month, fee_amount, paid_amount, status, paid_date)
select id, '2026-07', 5000, 5000, 'paid', '2026-07-03' from students where roll_no = 'MS-2026-001';

insert into fees (student_id, month, fee_amount, paid_amount, status)
select id, '2026-08', 5000, 0, 'pending' from students where roll_no = 'MS-2026-001';

insert into certificates (student_id, course_name, certificate_no, issue_date, issued_by, status)
select id, 'React & Node Bootcamp', 'CERT-2026-0001', '2026-08-01', 'Admin', 'issued' from students where roll_no = 'MS-2026-001';
