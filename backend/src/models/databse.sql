-- 1. CREATE DATABASE

-- CREATE DATABASE sanshrita;

-- 2. EXTENSIONS

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "system_stats";
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- 3. INSTITUTES

CREATE TABLE institutes (
    institute_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL,
    type TEXT,
    status TEXT DEFAULT 'active',
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- 4. USERS

CREATE TABLE users (
    user_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    institute_id UUID NOT NULL,
    email TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    phone TEXT,
    status TEXT DEFAULT 'active',
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    refresh_token TEXT,

    FOREIGN KEY (institute_id) REFERENCES institutes(institute_id) ON DELETE CASCADE
);

-- 5. ROLES

CREATE TABLE roles (
    role_id SERIAL PRIMARY KEY,
    role_name TEXT UNIQUE NOT NULL
);

-- 6. USER ROLES

CREATE TABLE user_roles (
    user_role_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL,
    role_id INT NOT NULL,

    UNIQUE (user_id, role_id),

    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE,
    FOREIGN KEY (role_id) REFERENCES roles(role_id) ON DELETE CASCADE
);

-- 7. PROGRAMS

CREATE TABLE programs (
    program_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    institute_id UUID NOT NULL,
    name TEXT NOT NULL,
    duration_years INT,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (institute_id) REFERENCES institutes(institute_id) ON DELETE CASCADE
);

-- 8. SUBJECTS

CREATE TABLE subjects (
    subject_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    institute_id UUID NOT NULL,
    name TEXT NOT NULL,
    code TEXT,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (institute_id) REFERENCES institutes(institute_id) ON DELETE CASCADE
);

-- 9. PROGRAM SUBJECTS

CREATE TABLE program_subjects (
    program_subject_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    program_id UUID NOT NULL,
    subject_id UUID NOT NULL,
    SEMESTER INT,

    UNIQUE (program_id, subject_id),

    FOREIGN KEY (program_id) REFERENCES programs(program_id) ON DELETE CASCADE,
    FOREIGN KEY (subject_id) REFERENCES subjects(subject_id) ON DELETE CASCADE
);

-- 10. ACADEMIC SESSIONS

CREATE TABLE academic_sessions (
    session_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    institute_id UUID NOT NULL,
    name TEXT NOT NULL,
    start_date DATE,
    end_date DATE,

    FOREIGN KEY (institute_id) REFERENCES institutes(institute_id) ON DELETE CASCADE
);

-- 11. TEACHERS

CREATE TABLE teachers (
    teacher_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL UNIQUE,
    institute_id UUID NOT NULL,
    department TEXT,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE,
    FOREIGN KEY (institute_id) REFERENCES institutes(institute_id) ON DELETE CASCADE
);

-- 12. STUDENTS

CREATE TABLE students (
    student_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL UNIQUE,
    institute_id UUID NOT NULL,
    program_id UUID,
    roll_no TEXT,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE,
    FOREIGN KEY (institute_id) REFERENCES institutes(institute_id) ON DELETE CASCADE,
    FOREIGN KEY (program_id) REFERENCES programs(program_id) ON DELETE SET NULL
);

-- 13. LECTURES

CREATE TABLE lectures (
    lecture_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    institute_id UUID NOT NULL,
    subject_id UUID NOT NULL,
    teacher_id UUID NOT NULL,
    session_id UUID NOT NULL,
    program_id UUID NOT NULL,

    lecture_date DATE NOT NULL,
    start_time TIME NOT NULL,
    end_time TIME NOT NULL,

    room_number TEXT,
    status TEXT DEFAULT 'scheduled',

    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (institute_id) REFERENCES institutes(institute_id) ON DELETE CASCADE,
    FOREIGN KEY (subject_id) REFERENCES subjects(subject_id),
    FOREIGN KEY (teacher_id) REFERENCES teachers(teacher_id),
    FOREIGN KEY (session_id) REFERENCES academic_sessions(session_id),
    FOREIGN KEY (program_id) REFERENCES programs(program_id)
);

-- 14. ATTENDANCE

CREATE TABLE attendance (
    attendance_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    institute_id UUID NOT NULL,
    lecture_id UUID NOT NULL,
    user_id UUID NOT NULL,

    status TEXT NOT NULL CHECK (status IN ('present','absent','late')),
    marked_by TEXT,
    confidence_score NUMERIC,
    timestamp TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,

    UNIQUE (lecture_id, user_id),

    FOREIGN KEY (institute_id) REFERENCES institutes(institute_id) ON DELETE CASCADE,
    FOREIGN KEY (lecture_id) REFERENCES lectures(lecture_id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE
);

-- 15. ANNOUNCEMENTS

CREATE TABLE announcements (
    announcement_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    institute_id UUID NOT NULL,
    posted_by UUID NOT NULL,

    title TEXT NOT NULL,
    content TEXT NOT NULL,
    visible_to TEXT NOT NULL CHECK (visible_to IN ('student','teacher','all')),

    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    expires_at TIMESTAMPTZ,

    FOREIGN KEY (institute_id) REFERENCES institutes(institute_id) ON DELETE CASCADE,
    FOREIGN KEY (posted_by) REFERENCES users(user_id) ON DELETE CASCADE
);


CREATE TABLE goal_status (
    status_id SERIAL PRIMARY KEY,
    status_name TEXT UNIQUE NOT NULL
);


-- 16. PERSONAL GOALS

CREATE TABLE personal_goals (
    goal_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    institute_id UUID NOT NULL,
    user_id UUID NOT NULL,
    goal_title TEXT,
    description TEXT,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    target_date DATE,
    goal_status INT,
    metadata JSONB,


    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE,
    FOREIGN KEY (institute_id) REFERENCES institutes(institute_id) ON DELETE CASCADE,
    FOREIGN KEY (goal_status) REFERENCES goal_status(status_id)
);

-- 17. USER AVATARS
CREATE TABLE user_avatar (
    avatar_id UUID PRIMARY KEY gen_random_uuid(),
    user_id UUID NOT NULL UNIQUE ,
    file_name TEXT NOT NULL,
    file_type TEXT NOT NULL DEFAULT 'WEBMP',
    file_path TEXT,  -- or URL/key
    size JSONB NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE
);

CREATE TABLE blacklisted_tokens (
    token TEXT NOT NULL unique,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO goal_status (status_name) VALUES
('in progress'),
('completed'),
('deferred'),
('cancelled'),
('late');

INSERT INTO roles (role_name) VALUES
('admin'),
('teacher'),
('student');


-- 18. INDEXES (PERFORMANCE)

CREATE INDEX idx_users_institute 
ON users(institute_id);

CREATE INDEX idx_lectures_institute_date
ON lectures(institute_id, lecture_date);

CREATE INDEX idx_attendance_lecture
ON attendance(lecture_id);

CREATE INDEX idx_attendance_student
ON attendance(user_id);