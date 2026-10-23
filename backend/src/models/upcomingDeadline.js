import {pool} from "../db/postgress";
function getUpcomingDeadline(data) {
  const { userId, instituteId } = data;
  pool.on("error", (err) => {
    console.error("Unexpected error on idle client", err);
    process.exit(-1);
  });

  const query = {
    text: "SELECT * FROM deadlines WHERE user_id = $1 AND institute_id = $2 AND deadline_date >= CURRENT_DATE ORDER BY deadline_date ASC",
    values: [userId, instituteId],
  };
  return pool.query(query);
}