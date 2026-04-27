const pool = require("../config/db");

const setGoal = async (userId, { type, target_value, current_value }) => {
  await pool.query(
    `INSERT INTO goals (user_id, type, target_value, current_value)
     VALUES (?, ?, ?, ?)
     ON DUPLICATE KEY UPDATE target_value = VALUES(target_value), current_value = VALUES(current_value)`,
    [userId, type, target_value, current_value]
  );
};

const getGoals = async (userId) => {
  const [rows] = await pool.query("SELECT * FROM goals WHERE user_id = ?", [userId]);
  return rows;
};

module.exports = { setGoal, getGoals };
