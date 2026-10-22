// testdata.js – fake/test data seeder – run once: node src/models/testdata.js
// Requires: npm install pg bcryptjs (already in dependencies)
// Uses env from src/config/.env via src/config/env.js

import pg from "pg";
import bcrypt from "bcryptjs";
import crypto from "crypto";
import env from '../config/env.js'

// ─── POOL (same config as your app) ─────────────────────────────────────────
const pool = new pg.Pool({
  host:     env.PG_HOST     || "localhost",
  port:     Number(env.PG_PORT || 5432),
  user:     env.PG_USER     || "postgres",
  password: env.PG_PASSWORD || "vedansh",
  database: env.PG_DATABASE || "sanshrita",
  max:      env.PG_POOL_MAX|| 10,
  idleTimeoutMillis:    env.PG_IDLE_TIMEOUT_MS ||30000,
  connectionTimeoutMillis: env.PG_CONN_TIMEOUT_MS || 2000,
});

const uid  = () => crypto.randomUUID();
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const rand = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
const randDate = (start, end) => {
  const ms = start.getTime() + Math.random() * (end.getTime() - start.getTime());
  return new Date(ms).toISOString().split("T")[0];
};
const randTime = () => {
  const h = rand(8, 17);
  const dur = pick([60, 90]);
  const sh = String(h).padStart(2, "0");
  const eh = String(h + Math.floor(dur / 60)).padStart(2, "0");
  const em = String(dur % 60).padStart(2, "0");
  return [`${sh}:00`, `${eh}:${em}`];
};

// ─── REFERENCE DATA ──────────────────────────────────────────────────────────

const INSTITUTES = [
  { name: "Rajiv Gandhi Institute of Technology",       type: "Engineering",  slug: "rgit"  },
  { name: "Symbiosis College of Commerce & Management", type: "Commerce",     slug: "sccm"  },
  { name: "National Institute of Advanced Studies",     type: "University",   slug: "nias"  },
  { name: "IMS Business School",                        type: "Management",   slug: "imsbs" },
];

const PROGRAMS = {
  rgit:  [
    { name: "B.Tech Computer Science Engineering",      code: "CSE",      years: 4 },
    { name: "B.Tech Electronics & Communication Eng.",  code: "ECE",      years: 4 },
    { name: "B.Tech CSE (Data Science)",                code: "CSE-DS",   years: 4 },
    { name: "B.Tech CSE (AI & ML)",                     code: "CSE-AIML", years: 4 },
    { name: "B.Tech Information Technology",            code: "IT",       years: 4 },
    { name: "B.Tech Mechanical Engineering",            code: "MECH",     years: 4 },
    { name: "B.Tech Civil Engineering",                 code: "CIVIL",    years: 4 },
  ],
  sccm:  [
    { name: "B.Com (Hons.)",                            code: "BCOM",     years: 3 },
    { name: "BBA General",                              code: "BBA",      years: 3 },
    { name: "BBA Finance",                              code: "BBA-FIN",  years: 3 },
    { name: "BBA Marketing",                            code: "BBA-MKT",  years: 3 },
    { name: "B.Com (Banking & Insurance)",              code: "BCOM-BI",  years: 3 },
    { name: "BCA",                                      code: "BCA",      years: 3 },
  ],
  nias:  [
    { name: "B.Tech Computer Science Engineering",      code: "CSE",      years: 4 },
    { name: "B.Tech CSE (AI & ML)",                     code: "CSE-AIML", years: 4 },
    { name: "B.Tech CSE (Data Science)",                code: "CSE-DS",   years: 4 },
    { name: "MCA",                                      code: "MCA",      years: 2 },
    { name: "M.Tech CSE",                               code: "MTCSE",    years: 2 },
    { name: "B.Sc Computer Science",                    code: "BSCS",     years: 3 },
    { name: "LLB (Hons.)",                              code: "LLB",      years: 3 },
  ],
  imsbs: [
    { name: "MBA General Management",                   code: "MBA",      years: 2 },
    { name: "MBA Finance",                              code: "MBA-FIN",  years: 2 },
    { name: "MBA Marketing",                            code: "MBA-MKT",  years: 2 },
    { name: "MBA Human Resources",                      code: "MBA-HR",   years: 2 },
    { name: "BBA General",                              code: "BBA",      years: 3 },
    { name: "BBA Digital Marketing",                    code: "BBA-DM",   years: 3 },
  ],
};

// semester → subjects for each program code
const SUBJECTS = {
  CSE: {
    1: ["Engineering Mathematics I","Physics for Engineers","C Programming","Digital Electronics","Communication Skills"],
    2: ["Engineering Mathematics II","Chemistry","Data Structures","Computer Organisation","Environmental Science"],
    3: ["Discrete Mathematics","Algorithms","Database Management Systems","Operating Systems","OOP"],
    4: ["Theory of Computation","Computer Networks","Software Engineering","Microprocessors","Probability & Statistics"],
    5: ["Compiler Design","Artificial Intelligence","Web Technologies","Elective I","Mini Project"],
    6: ["Machine Learning","Information Security","Cloud Computing","Elective II","Industrial Training"],
    7: ["Distributed Systems","Big Data Analytics","Elective III","Major Project I"],
    8: ["Major Project II","Elective IV","Professional Ethics","Entrepreneurship"],
  },
  ECE: {
    1: ["Engineering Mathematics I","Physics","Basic Electronics","C Programming","Communication Skills"],
    2: ["Engineering Mathematics II","Network Analysis","Electronic Devices","Digital Systems","Environmental Science"],
    3: ["Signals & Systems","Analog Circuits","Electromagnetic Theory","Data Structures","Microcontrollers"],
    4: ["Digital Communication","VLSI Design","Control Systems","Microprocessors","Probability & Random Process"],
    5: ["RF & Microwave Engineering","DSP","Wireless Communication","Elective I","Mini Project"],
    6: ["Optical Fiber Communication","Embedded Systems","IoT","Elective II","Industrial Training"],
    7: ["5G Networks","MEMS","Elective III","Major Project I"],
    8: ["Major Project II","Elective IV","Professional Ethics","Entrepreneurship"],
  },
  "CSE-DS": {
    1: ["Engineering Mathematics I","Statistics I","Python Programming","Database Fundamentals","Communication Skills"],
    2: ["Engineering Mathematics II","Statistics II","Data Structures","Linear Algebra","Environmental Science"],
    3: ["Database Management","Exploratory Data Analysis","Algorithms","Probability","OOP with Java"],
    4: ["Machine Learning I","Data Warehousing","Big Data Technologies","Computer Networks","Software Engineering"],
    5: ["Machine Learning II","Deep Learning","Natural Language Processing","Elective I","Data Science Project I"],
    6: ["Time Series Analysis","Computer Vision","Cloud for Data Science","Elective II","Industrial Training"],
    7: ["Advanced ML","Data Engineering","Elective III","Capstone Project I"],
    8: ["Capstone Project II","Elective IV","Ethics in AI","Entrepreneurship"],
  },
  "CSE-AIML": {
    1: ["Engineering Mathematics I","Statistics","Python Programming","Digital Electronics","Communication Skills"],
    2: ["Engineering Mathematics II","Linear Algebra","Data Structures","Probability Theory","Environmental Science"],
    3: ["Algorithms","Machine Learning I","Neural Networks","Database Systems","OOP"],
    4: ["Deep Learning","Computer Vision","NLP Fundamentals","Reinforcement Learning","Computer Networks"],
    5: ["Advanced Deep Learning","Generative AI","Robotics","Elective I","AI Project I"],
    6: ["MLOps","Autonomous Systems","Ethics in AI","Elective II","Industrial Training"],
    7: ["Research Methodology","Advanced NLP","Elective III","Capstone I"],
    8: ["Capstone II","Elective IV","Professional Ethics","Startup Ecosystem"],
  },
  IT: {
    1: ["Engineering Mathematics I","Physics","C Programming","Computer Fundamentals","Communication Skills"],
    2: ["Engineering Mathematics II","Data Structures","Network Basics","OOP","Environmental Science"],
    3: ["Database Systems","Web Development","Algorithms","Operating Systems","Discrete Math"],
    4: ["Software Engineering","Computer Networks","Information Security","Mobile Computing","Statistics"],
    5: ["Cloud Computing","DevOps","Elective I","IoT","Mini Project"],
    6: ["Blockchain","Digital Marketing Tech","Elective II","ERP Systems","Industrial Training"],
    7: ["IT Project Management","AI Applications","Elective III","Major Project I"],
    8: ["Major Project II","Elective IV","IT Law & Ethics","Entrepreneurship"],
  },
  MECH: {
    1: ["Engineering Mathematics I","Physics","Engineering Drawing","Workshop Practice","Communication Skills"],
    2: ["Engineering Mathematics II","Chemistry","Strength of Materials","Thermodynamics I","Environmental Science"],
    3: ["Fluid Mechanics","Manufacturing Process","Kinematics","Material Science","Numerical Methods"],
    4: ["Thermodynamics II","Machine Design","Heat Transfer","Metrology","Industrial Engineering"],
    5: ["CAD/CAM","Robotics","Automobile Engineering","Elective I","Mini Project"],
    6: ["Finite Element Analysis","HVAC","Elective II","Quality Engineering","Industrial Training"],
    7: ["Product Design","Mechatronics","Elective III","Major Project I"],
    8: ["Major Project II","Elective IV","Professional Ethics","Entrepreneurship"],
  },
  CIVIL: {
    1: ["Engineering Mathematics I","Physics","Engineering Drawing","Surveying I","Communication Skills"],
    2: ["Engineering Mathematics II","Fluid Mechanics I","Strength of Materials","Construction Materials","Environmental Science"],
    3: ["Structural Analysis I","Concrete Technology","Geotechnical Engineering","Surveying II","Hydraulics"],
    4: ["Structural Analysis II","Environmental Engineering","Transportation Engineering","Estimating","Statistics"],
    5: ["Design of RCC Structures","Foundation Engineering","Water Resources","Elective I","Mini Project"],
    6: ["Steel Structures","Urban Planning","Elective II","Remote Sensing","Industrial Training"],
    7: ["Bridge Engineering","Disaster Management","Elective III","Major Project I"],
    8: ["Major Project II","Elective IV","Professional Ethics","Entrepreneurship"],
  },
  BCOM: {
    1: ["Financial Accounting","Business Economics","Business Communication","Computer Applications","Environmental Studies"],
    2: ["Corporate Accounting","Business Statistics","Business Law","Banking & Finance","Hindi"],
    3: ["Income Tax","Cost Accounting","Company Law","Auditing","Elective I"],
    4: ["Management Accounting","Advanced Tax","Financial Management","Business Ethics","Elective II"],
    5: ["Advanced Corporate Accounting","International Finance","Elective III","Project Work"],
    6: ["Strategic Management","Elective IV","Elective V","Internship"],
  },
  BBA: {
    1: ["Principles of Management","Business Accounting","Business Mathematics","Business Communication","Environmental Studies"],
    2: ["Organizational Behaviour","Business Economics","Business Statistics","Computer Applications","Hindi"],
    3: ["Financial Management","Marketing Management","HRM","Business Law","Elective I"],
    4: ["Operations Management","Research Methodology","Entrepreneurship","Strategic Management","Elective II"],
    5: ["International Business","Business Ethics","Elective III","Project Work I"],
    6: ["Digital Business","Leadership","Elective IV","Internship & Project II"],
  },
  "BBA-FIN": {
    1: ["Principles of Management","Financial Accounting","Business Mathematics","Business Communication","Environmental Studies"],
    2: ["Corporate Finance","Business Economics","Business Statistics","Banking Operations","Hindi"],
    3: ["Financial Markets","Investment Analysis","Taxation I","Financial Modelling","Elective I"],
    4: ["Portfolio Management","Advanced Taxation","Derivatives","Risk Management","Elective II"],
    5: ["International Finance","Wealth Management","Elective III","Project Work I"],
    6: ["Fintech","Financial Ethics","Elective IV","Internship & Project II"],
  },
  "BBA-MKT": {
    1: ["Principles of Management","Business Accounting","Business Mathematics","Business Communication","Environmental Studies"],
    2: ["Consumer Behaviour","Business Economics","Business Statistics","Digital Basics","Hindi"],
    3: ["Marketing Management","Brand Management","Sales Management","Market Research","Elective I"],
    4: ["Advertising & PR","Retail Management","CRM","Entrepreneurship","Elective II"],
    5: ["Digital Marketing","International Marketing","Elective III","Project Work I"],
    6: ["Social Media Marketing","Marketing Ethics","Elective IV","Internship & Project II"],
  },
  "BCOM-BI": {
    1: ["Financial Accounting","Banking Theory","Business Mathematics","Business Communication","Environmental Studies"],
    2: ["Banking Operations","Insurance Fundamentals","Business Statistics","Business Law","Hindi"],
    3: ["Banking Law","Life Insurance","Cost Accounting","Income Tax","Elective I"],
    4: ["General Insurance","Advanced Banking","Risk Management","Financial Management","Elective II"],
    5: ["International Banking","Reinsurance","Elective III","Project Work"],
    6: ["Digital Banking","Actuarial Basics","Elective IV","Internship"],
  },
  BCA: {
    1: ["Programming in C","Mathematics I","Digital Electronics","Communication Skills","Environmental Studies"],
    2: ["Data Structures","Mathematics II","Database Management","OOP with C++","Hindi"],
    3: ["Computer Networks","Web Technologies","Operating Systems","Python","Software Engineering"],
    4: ["Java Programming","Cloud Computing","Information Security","Mobile App Dev","Elective I"],
    5: ["Machine Learning Basics","Big Data","Elective II","Project Work I"],
    6: ["Advanced Web Dev","DevOps","Elective III","Internship & Project II"],
  },
  MCA: {
    1: ["Advanced Algorithms","Database Systems","Computer Networks","Software Engineering","Research Methodology"],
    2: ["Machine Learning","Cloud Computing","Mobile Computing","Web Technologies","Elective I"],
    3: ["Distributed Systems","Information Security","Elective II","Major Project I"],
    4: ["Major Project II","Elective III","Professional Ethics","Entrepreneurship"],
  },
  MTCSE: {
    1: ["Advanced Algorithms","Advanced OS","Research Methodology","Elective I","Seminar"],
    2: ["Machine Learning","Cloud & Distributed Computing","Elective II","Elective III"],
    3: ["Thesis Work I","Elective IV"],
    4: ["Thesis Work II","Paper Presentation"],
  },
  BSCS: {
    1: ["Programming in C","Mathematics I","Digital Electronics","Communication Skills","Environmental Studies"],
    2: ["Data Structures","Mathematics II","Database Systems","OOP","Physics"],
    3: ["Computer Networks","Web Dev","Operating Systems","Discrete Math","Statistics"],
    4: ["Software Engineering","AI Fundamentals","Mobile Dev","Elective I"],
    5: ["Machine Learning","Information Security","Elective II","Project I"],
    6: ["Cloud Computing","Elective III","Internship","Project II"],
  },
  LLB: {
    1: ["Law of Torts","Constitutional Law I","Law of Contract","Legal Methods","Environmental Law"],
    2: ["Constitutional Law II","Family Law I","Criminal Law I","Legal Writing","History of Courts"],
    3: ["Family Law II","Criminal Law II","Property Law","Jurisprudence","Elective I"],
    4: ["Company Law","Administrative Law","Labour Law","Evidence Law","Elective II"],
    5: ["Civil Procedure Code","Criminal Procedure Code","Elective III","Moot Court"],
    6: ["Professional Ethics","Drafting & Pleading","Elective IV","Internship"],
  },
  MBA: {
    1: ["Managerial Economics","Accounting for Managers","Organisational Behaviour","Business Statistics","Communication"],
    2: ["Marketing Management","Financial Management","HRM","Operations Management","Research Methodology"],
    3: ["Strategic Management","Business Ethics","Elective I","Elective II","Summer Internship Report"],
    4: ["Entrepreneurship","Elective III","Elective IV","Dissertation"],
  },
  "MBA-FIN": {
    1: ["Managerial Economics","Accounting for Managers","Organisational Behaviour","Business Statistics","Communication"],
    2: ["Financial Markets","Corporate Finance","Investment Banking","Risk Management","Research Methodology"],
    3: ["Derivatives & Structured Products","Private Equity","Elective I","Elective II","Summer Internship Report"],
    4: ["Mergers & Acquisitions","Elective III","Elective IV","Dissertation"],
  },
  "MBA-MKT": {
    1: ["Managerial Economics","Accounting for Managers","Organisational Behaviour","Business Statistics","Communication"],
    2: ["Consumer Behaviour","Brand Management","Sales Force Management","Digital Marketing","Research Methodology"],
    3: ["Retail & Distribution","B2B Marketing","Elective I","Elective II","Summer Internship Report"],
    4: ["Global Marketing","Elective III","Elective IV","Dissertation"],
  },
  "MBA-HR": {
    1: ["Managerial Economics","Accounting for Managers","Organisational Behaviour","Business Statistics","Communication"],
    2: ["Talent Acquisition","Learning & Development","Compensation Management","Industrial Relations","Research Methodology"],
    3: ["HR Analytics","Diversity & Inclusion","Elective I","Elective II","Summer Internship Report"],
    4: ["Change Management","Elective III","Elective IV","Dissertation"],
  },
  "BBA-DM": {
    1: ["Principles of Management","Business Accounting","Business Mathematics","Business Communication","Environmental Studies"],
    2: ["Digital Marketing Basics","Business Economics","Web Analytics","Content Creation","Hindi"],
    3: ["SEO & SEM","Social Media Marketing","E-Commerce","Copywriting","Elective I"],
    4: ["Performance Marketing","Marketing Automation","Influencer Marketing","Entrepreneurship","Elective II"],
    5: ["Data-Driven Marketing","Mobile Marketing","Elective III","Project Work I"],
    6: ["Brand Strategy","Ethics in Digital Media","Elective IV","Internship & Project II"],
  },
};

const FIRST_NAMES = ["Aarav","Aryan","Vivaan","Aditya","Vihaan","Sai","Arjun","Reyansh","Ayaan","Krishna",
  "Ishaan","Shaurya","Atharva","Advik","Dhruv","Kabir","Ritvik","Aarush","Parth","Nikhil",
  "Priya","Ananya","Isha","Pooja","Meera","Sneha","Riya","Kavya","Nisha","Shreya",
  "Divya","Tanvi","Neha","Simran","Aisha","Kriti","Sonam","Anjali","Swati","Mansi",
  "Rohan","Rahul","Karan","Vikram","Amit","Suresh","Rajesh","Deepak","Gaurav","Manish",
  "Sunita","Rekha","Geeta","Lata","Usha","Manju","Saroj","Shobha","Kamla","Poonam",
  "Dev","Siddharth","Aakash","Tushar","Harsh","Yash","Rishabh","Shubham","Varun","Mohit",
  "Nidhi","Sakshi","Pallavi","Preeti","Komal","Sweta","Jyoti","Rani","Bharti","Sunaina"];

const LAST_NAMES = ["Sharma","Verma","Gupta","Singh","Kumar","Patel","Shah","Mehta","Joshi","Yadav",
  "Tiwari","Mishra","Pandey","Dubey","Shukla","Srivastava","Chauhan","Rajput","Rana","Nair",
  "Reddy","Pillai","Menon","Iyer","Krishnan","Rajan","Bose","Das","Roy","Ghosh",
  "Chatterjee","Banerjee","Mukherjee","Sen","Chakraborty","Kapoor","Malhotra","Khanna","Bhatia","Arora",
  "Chopra","Gill","Dhillon","Sidhu","Bajwa","Sandhu","Grewal","Brar","Cheema","Anand"];

const DEPARTMENTS = ["Computer Science","Electronics","Mathematics","Physics","Management",
  "Law","Commerce","Humanities","Civil Engineering","Mechanical Engineering"];

const ROOMS = ["A101","A102","A103","B201","B202","B203","C301","C302","Lab1","Lab2","Seminar Hall"];
const MARKED_BY = ["facial_recognition","manual","rfid","qr_code"];

const ANNOUNCEMENTS = [
  { title: "Examination Schedule Released",  content: "The end semester examination schedule has been released. Please check the notice board and college portal.", visible_to: "all" },
  { title: "Holiday Notice",                 content: "The institute will remain closed on account of the upcoming national holiday. Regular classes will resume the following day.", visible_to: "all" },
  { title: "Attendance Shortage Warning",    content: "Students with attendance below 75% are advised to meet their respective faculty coordinator immediately.", visible_to: "student" },
  { title: "Faculty Development Programme",  content: "All faculty members are requested to attend the FDP scheduled this Friday at 10:00 AM in Seminar Hall.", visible_to: "teacher" },
  { title: "Lab Practical Dates Updated",    content: "The practical examination dates for all laboratory subjects have been revised. Updated schedule is available on the portal.", visible_to: "student" },
  { title: "Guest Lecture: Industry Expert", content: "A guest lecture by an industry expert is scheduled. Attendance is compulsory for all final year students.", visible_to: "student" },
  { title: "Result Declaration",             content: "Semester examination results have been declared. Students can check their marks on the institute portal.", visible_to: "student" },
  { title: "Research Paper Submission",      content: "All faculty members must submit their research papers for the annual journal by end of this month.", visible_to: "teacher" },
  { title: "Sports Day Registration Open",   content: "Annual Sports Day registrations are now open. Interested students can register at the sports office.", visible_to: "all" },
  { title: "Library Timings Extended",       content: "The central library will remain open until 9 PM on all working days till the end of examination week.", visible_to: "all" },
  { title: "Placement Drive Announcement",   content: "Campus recruitment drive by leading companies is scheduled next month. Register on the placement portal.", visible_to: "student" },
  { title: "Fee Submission Reminder",        content: "Students who have not submitted their semester fees are requested to do so at the accounts office immediately.", visible_to: "student" },
  { title: "Scholarship Applications Invited", content: "Applications for merit-cum-means scholarships are now open. Last date for submission is 30 days from today.", visible_to: "student" },
  { title: "New Course Material Uploaded",   content: "Course material for all subjects has been updated on the LMS. Students are advised to download it.", visible_to: "student" },
  { title: "Anti-Ragging Awareness Drive",   content: "An anti-ragging awareness session is scheduled for all first-year students. Attendance is mandatory.", visible_to: "student" },
];

const SESSIONS = [
  { name: "2022-23 Odd",  start: new Date("2022-07-15"), end: new Date("2022-12-31") },
  { name: "2022-23 Even", start: new Date("2023-01-10"), end: new Date("2023-06-30") },
  { name: "2023-24 Odd",  start: new Date("2023-07-15"), end: new Date("2023-12-31") },
  { name: "2023-24 Even", start: new Date("2024-01-10"), end: new Date("2024-06-30") },
  { name: "2024-25 Odd",  start: new Date("2024-07-15"), end: new Date("2024-12-31") },
  { name: "2024-25 Even", start: new Date("2025-01-10"), end: new Date("2025-06-30") },
];

// ─── BATCH INSERT HELPER ─────────────────────────────────────────────────────
// Inserts rows in chunks using a single multi-row INSERT per chunk.
// cols  = ["col1","col2",...]
// rows  = [[val1, val2, ...], ...]
async function batchInsert(client, table, cols, rows, chunkSize = 500) {
  for (let i = 0; i < rows.length; i += chunkSize) {
    const chunk = rows.slice(i, i + chunkSize);
    let pIdx = 1;
    const placeholders = chunk.map(row => {
      const p = row.map(() => `$${pIdx++}`).join(", ");
      return `(${p})`;
    }).join(", ");
    const values = chunk.flat();
    await client.query(
      `INSERT INTO ${table} (${cols.join(", ")}) VALUES ${placeholders}`,
      values
    );
  }
}

// ─── PROGRESS LOGGER ────────────────────────────────────────────────────────
function log(msg) { console.log(`  ✓  ${msg}`); }

// ─── MAIN SEED ───────────────────────────────────────────────────────────────
async function seed() {
  const client = await pool.connect();
  console.log("\n🌱  Starting Sanshrita seed...\n");

  try {
    await client.query("BEGIN");

    // ── 1. INSTITUTES ────────────────────────────────────────────────────────
    const instRows = INSTITUTES.map(i => [uid(), i.name, i.type, "active"]);
    await batchInsert(client, "institutes",
      ["institute_id","name","type","status"], instRows);
    // fetch back with IDs
    const { rows: dbInsts } = await client.query(
      `SELECT institute_id, name FROM institutes ORDER BY created_at DESC LIMIT ${INSTITUTES.length}`
    );
    // map slug → institute_id
    const instMap = {};
    for (const inst of INSTITUTES) {
      const found = dbInsts.find(r => r.name === inst.name);
      instMap[inst.slug] = found.institute_id;
    }
    log(`Institutes: ${INSTITUTES.length}`);

    // ── 2. PROGRAMS ──────────────────────────────────────────────────────────
    // prog: { id, institute_id, code, semesters }
    const allPrograms = [];
    const progInsertRows = [];
    for (const [slug, list] of Object.entries(PROGRAMS)) {
      const instId = instMap[slug];
      for (const p of list) {
        const id = uid();
        allPrograms.push({ id, institute_id: instId, code: p.code, semesters: p.years * 2 });
        progInsertRows.push([id, instId, p.name, p.years]);
      }
    }
    await batchInsert(client, "programs",
      ["program_id","institute_id","name","duration_years"], progInsertRows);
    log(`Programs: ${allPrograms.length}`);

    // ── 3. SUBJECTS + PROGRAM_SUBJECTS ───────────────────────────────────────
    const subjectRegistry = new Map(); // "instId|subName" → subject_id
    const subjectRows = [];
    const psRows = [];

    for (const prog of allPrograms) {
      const semMap = SUBJECTS[prog.code] ?? {};
      for (const [sem, names] of Object.entries(semMap)) {
        for (const name of names) {
          const key = `${prog.institute_id}|${name}`;
          if (!subjectRegistry.has(key)) {
            const sid = uid();
            const code = name.slice(0, 4).toUpperCase().replace(/\s/g, "") + rand(100, 999);
            subjectRegistry.set(key, sid);
            subjectRows.push([sid, prog.institute_id, name, code]);
          }
          psRows.push([uid(), prog.id, subjectRegistry.get(key), Number(sem)]);
        }
      }
    }
    await batchInsert(client, "subjects",
      ["subject_id","institute_id","name","code"], subjectRows);
    await batchInsert(client, "program_subjects",
      ["program_subject_id","program_id","subject_id","semester"], psRows);
    log(`Subjects: ${subjectRows.length}  |  Program-subjects: ${psRows.length}`);

    // ── 4. ACADEMIC SESSIONS ─────────────────────────────────────────────────
    const allSessions = [];
    const sessRows = [];
    for (const slug of Object.keys(PROGRAMS)) {
      const instId = instMap[slug];
      for (const s of SESSIONS) {
        const id = uid();
        allSessions.push({ id, institute_id: instId, ...s });
        sessRows.push([id, instId, s.name, s.start.toISOString().split("T")[0], s.end.toISOString().split("T")[0]]);
      }
    }
    await batchInsert(client, "academic_sessions",
      ["session_id","institute_id","name","start_date","end_date"], sessRows);
    log(`Academic sessions: ${allSessions.length}`);

    // ── 5. USERS ─────────────────────────────────────────────────────────────
    const HASH = await bcrypt.hash("Password@123", 10); // same hash for all (seed only)

    const allUsers      = [];  // { user_id, institute_id, role }
    const teacherMeta   = [];  // { teacher_id, user_id, institute_id }
    const studentMeta   = [];  // { student_id, user_id, institute_id, program_id }
    const userRows      = [];
    const userRoleRows  = [];
    const teacherRows   = [];
    const studentRows   = [];

    for (const [slug, instId] of Object.entries(instMap)) {
      const instProgs = allPrograms.filter(p => p.institute_id === instId);
      let emailIdx = 0;

      const makeUser = (role, overrideEmail) => {
        emailIdx++;
        const fn = pick(FIRST_NAMES), ln = pick(LAST_NAMES);
        const email = overrideEmail ?? `${fn.toLowerCase()}.${ln.toLowerCase()}${emailIdx}@${slug}.edu.in`;
        const phone = "9" + Array.from({ length: 9 }, () => rand(0, 9)).join("");
        const uid_ = uid();
        userRows.push([uid_, instId, email, HASH, phone, "active"]);
        const roleId = role === "admin" ? 1 : role === "teacher" ? 2 : 3;
        userRoleRows.push([uid(), uid_, roleId]);
        allUsers.push({ user_id: uid_, institute_id: instId, role });
        return uid_;
      };

      // 5 admins
      for (let i = 0; i < 5; i++) makeUser("admin", `admin${i + 1}@${slug}.edu.in`);

      // 200 teachers
      for (let i = 0; i < 200; i++) {
        const uid_ = makeUser("teacher");
        const tid = uid();
        teacherRows.push([tid, uid_, instId, pick(DEPARTMENTS)]);
        teacherMeta.push({ teacher_id: tid, user_id: uid_, institute_id: instId });
      }

      // 795 students
      for (let i = 0; i < 795; i++) {
        const uid_ = makeUser("student");
        const prog = pick(instProgs);
        const stid = uid();
        const roll = `${slug.toUpperCase()}${rand(2020, 2024)}${String(i + 1).padStart(4, "0")}`;
        studentRows.push([stid, uid_, instId, prog.id, roll]);
        studentMeta.push({ student_id: stid, user_id: uid_, institute_id: instId, program_id: prog.id });
      }
    }

    await batchInsert(client, "users",
      ["user_id","institute_id","email","password_hash","phone","status"], userRows);
    await batchInsert(client, "user_roles",
      ["user_role_id","user_id","role_id"], userRoleRows);
    await batchInsert(client, "teachers",
      ["teacher_id","user_id","institute_id","department"], teacherRows);
    await batchInsert(client, "students",
      ["student_id","user_id","institute_id","program_id","roll_no"], studentRows);
    log(`Users: ${userRows.length}  (admins: 20 | teachers: 800 | students: 3180)`);

    // ── 6. LECTURES ──────────────────────────────────────────────────────────
    const LECTURE_STATUSES = ["completed","completed","completed","completed","scheduled","cancelled"];
    const lectureRows   = [];
    const lecturesMeta  = []; // { lecture_id, institute_id, status, prog_id }

    for (const [slug, instId] of Object.entries(instMap)) {
      const instTeachers = teacherMeta.filter(t => t.institute_id === instId);
      const instSessions = allSessions.filter(s => s.institute_id === instId);
      const instProgs    = allPrograms.filter(p => p.institute_id === instId);

      for (let i = 0; i < 500; i++) {
        const prog    = pick(instProgs);
        const progPS  = psRows.filter(r => r[1] === prog.id);
        if (!progPS.length) continue;
        const ps      = pick(progPS); // [ps_id, prog_id, subject_id, sem]
        const teacher = pick(instTeachers);
        const session = pick(instSessions);
        const [st, et] = randTime();
        const status  = pick(LECTURE_STATUSES);
        const lid     = uid();

        lectureRows.push([
          lid, instId, ps[2], teacher.teacher_id, session.id, prog.id,
          randDate(session.start, session.end), st, et,
          pick(ROOMS), status
        ]);
        lecturesMeta.push({ lecture_id: lid, institute_id: instId, status, program_id: prog.id });
      }
    }
    await batchInsert(client, "lectures",
      ["lecture_id","institute_id","subject_id","teacher_id","session_id","program_id",
       "lecture_date","start_time","end_time","room_number","status"], lectureRows);
    log(`Lectures: ${lectureRows.length}`);

    // ── 7. ATTENDANCE ────────────────────────────────────────────────────────
    const attendanceRows = [];
    const seenPairs = new Set(); // prevent duplicate (lecture_id, user_id)

    for (const lec of lecturesMeta) {
      if (lec.status !== "completed") continue;
      const progStudents = studentMeta
        .filter(s => s.program_id === lec.program_id)
        .slice(0, 40);

      for (const stu of progStudents) {
        const pair = `${lec.lecture_id}|${stu.user_id}`;
        if (seenPairs.has(pair)) continue;
        seenPairs.add(pair);

        const r = Math.random();
        const status = r < 0.85 ? "present" : r < 0.90 ? "late" : "absent";
        const confidence = Number((status === "present"
          ? 0.75 + Math.random() * 0.24
          : 0.50 + Math.random() * 0.35
        ).toFixed(4));

        attendanceRows.push([
          uid(), lec.institute_id, lec.lecture_id, stu.user_id,
          status, pick(MARKED_BY), confidence
        ]);
      }
    }
    await batchInsert(client, "attendance",
      ["attendance_id","institute_id","lecture_id","user_id","status","marked_by","confidence_score"],
      attendanceRows, 300);
    log(`Attendance: ${attendanceRows.length}`);

    // ── 8. ANNOUNCEMENTS ─────────────────────────────────────────────────────
    const announcementRows = [];
    for (const [slug, instId] of Object.entries(instMap)) {
      const posters = allUsers.filter(u => u.institute_id === instId && (u.role === "admin" || u.role === "teacher"));
      for (const a of ANNOUNCEMENTS) {
        const created = new Date(randDate(new Date("2023-01-01"), new Date("2025-06-30")));
        const expires = new Date(created.getTime() + rand(7, 60) * 86400000);
        announcementRows.push([
          uid(), instId, pick(posters).user_id,
          a.title, a.content, a.visible_to,
          created.toISOString(), expires.toISOString()
        ]);
      }
    }
    await batchInsert(client, "announcements",
      ["announcement_id","institute_id","posted_by","title","content","visible_to","created_at","expires_at"],
      announcementRows);
    log(`Announcements: ${announcementRows.length}`);

    // ── COMMIT ───────────────────────────────────────────────────────────────
    await client.query("COMMIT");

    console.log("\n✅  Seed complete!\n");
    console.log("  Table              Rows");
    console.log("  ─────────────────────────────");
    console.log(`  institutes         ${INSTITUTES.length}`);
    console.log(`  programs           ${allPrograms.length}`);
    console.log(`  subjects           ${subjectRows.length}`);
    console.log(`  program_subjects   ${psRows.length}`);
    console.log(`  academic_sessions  ${allSessions.length}`);
    console.log(`  users              ${userRows.length}`);
    console.log(`  user_roles         ${userRoleRows.length}`);
    console.log(`  teachers           ${teacherRows.length}`);
    console.log(`  students           ${studentRows.length}`);
    console.log(`  lectures           ${lectureRows.length}`);
    console.log(`  attendance         ${attendanceRows.length}`);
    console.log(`  announcements      ${announcementRows.length}`);
    console.log("  ─────────────────────────────");
    const total = userRows.length + teacherRows.length + studentRows.length +
      subjectRows.length + psRows.length + lectureRows.length +
      attendanceRows.length + announcementRows.length;
    console.log(`  TOTAL (approx)     ${total}\n`);

  } catch (err) {
    await client.query("ROLLBACK");
    console.error("\n❌  Seed failed — rolled back.\n", err);
    process.exit(1);
  } finally {
    client.release();
    await pool.end();
  }
}

seed();