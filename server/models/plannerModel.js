const pool = require("../config/db");

const addPlan = async (userId, { day, planned_workout }) => {
  const [result] = await pool.query(
    `INSERT INTO planner (user_id, day, planned_workout)
     VALUES (?, ?, ?)`,
    [userId, day, planned_workout]
  );
  return result.insertId;
};

const getPlans = async (userId) => {
  const [rows] = await pool.query(
    "SELECT * FROM planner WHERE user_id = ? ORDER BY FIELD(day,'Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday')",
    [userId]
  );
  return rows;
};

module.exports = { addPlan, getPlans };
