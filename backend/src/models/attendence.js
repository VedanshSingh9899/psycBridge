import {pool} from "../db/postgress.js";

function getAttendence(data) {
  const { userId, instituteId } = data;
  pool.on("error", (err) => {
    console.error("Unexpected error on idle client", err);
    process.exit(-1);
  });

  const query = {
    text: "SELECT * FROM USERS WHERE user_id = $1 AND institute_id = $2 LIMIT 5",
    values: [userId, instituteId],
  };
  return pool.query(query);
}

function getlectureAttendence(data) {
  const { userId, instituteId, lectureId } = data;
  pool.on("error", (err) => {
    console.error("Unexpected error on idle client", err);
    process.exit(-1);
  });

  const query = {
    text: "SELECT COUNT(*) FROM attendance WHERE user_id = $1 AND institute_id = $2 AND lecture_id = $3 AND STATUS = 'present'",
    values: [userId, instituteId, lectureId],
  };
  return pool.query(query);
}

function getAttendenceByDate(data) {
  const { userId, instituteId, date } = data;
  pool.on("error", (err) => {
    console.error("Unexpected error on idle client", err);
    process.exit(-1);
  });

  const query = {
    text: "SELECT COUNT(*) FROM attendance WHERE user_id = $1 AND institute_id = $2 AND date = $3 AND STATUS = 'present'",
    values: [userId, instituteId, date],
  };
  return pool.query(query);
}

export { getAttendence, getlectureAttendence, getAttendenceByDate };

// Test execution (only runs if you execute this file directly, avoids breaking imports)
if (process.argv[1] && process.argv[1].endsWith('attendence.js')) {
  (async () => {
    try {
      const res = await getAttendence({ userId: "42848203-5ef4-4e98-801b-dd5a38b446b7", instituteId: "67d45820-7c77-4069-8886-41e3fd3fd42a" });
      console.log("Answers:", res.rows[0]);
    } catch (err) {
      console.error("Error executing query:", err);
      if (err && err.code === "42P01") {
        console.warn("Table not found. Running a fallback query to show connectivity.");
        try {
          const info = await pool.query("SELECT NOW() AS now");
          console.log({ fallback: info.rows[0] });
        } catch (e) {
          console.error("Fallback query failed:", e);
        }
      }
    } finally {
      try {
        await pool.end();
        console.log("PostgreSQL pool has ended.");
      } catch (e) {
        // ignore
      }
    }
  })();
}