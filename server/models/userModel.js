const pool = require("../config/db");

const createUser = async ({ name, email, password, goal, height, weight }) => {
  const [result] = await pool.query(
    "INSERT INTO users (name, email, password, goal, height, weight) VALUES (?, ?, ?, ?, ?, ?)",
    [name, email, password, goal, height, weight]
  );
  return result.insertId;
};

const getUserByEmail = async (email) => {
  const [rows] = await pool.query("SELECT * FROM users WHERE email = ?", [email]);
  return rows[0];
};

const getUserById = async (id) => {
  const [rows] = await pool.query(
    "SELECT id, name, email, goal, height, weight FROM users WHERE id = ?",
    [id]
  );
  return rows[0];
};

const updateUserProfile = async (id, { name, goal, height, weight }) => {
  await pool.query(
    "UPDATE users SET name = ?, goal = ?, height = ?, weight = ? WHERE id = ?",
    [name, goal, height, weight, id]
  );
};

module.exports = {
  createUser,
  getUserByEmail,
  getUserById,
  updateUserProfile
};
