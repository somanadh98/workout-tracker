const pool = require("../config/db");

const getExercises = async ({ category, search }) => {
  let query = "SELECT * FROM exercises WHERE 1=1";
  const params = [];

  if (category) {
    query += " AND category = ?";
    params.push(category);
  }
  if (search) {
    query += " AND name LIKE ?";
    params.push(`%${search}%`);
  }

  query += " ORDER BY name";
  const [rows] = await pool.query(query, params);
  return rows;
};

const addExercise = async ({ name, category }) => {
  const [result] = await pool.query(
    "INSERT INTO exercises (name, category) VALUES (?, ?)",
    [name, category]
  );
  return result.insertId;
};

module.exports = { getExercises, addExercise };
