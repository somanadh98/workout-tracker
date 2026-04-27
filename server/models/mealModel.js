const pool = require("../config/db");

const getMeals = async ({ category, search }) => {
  let query = "SELECT * FROM meals WHERE 1=1";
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

const addUserMeal = async (userId, mealId, date) => {
  const [result] = await pool.query(
    "INSERT INTO user_meals (user_id, meal_id, date) VALUES (?, ?, ?)",
    [userId, mealId, date]
  );
  return result.insertId;
};

const getUserMeals = async (userId) => {
  const [rows] = await pool.query(
    `SELECT um.id, um.date, m.name, m.category, m.calories, m.protein, m.carbs, m.fats
     FROM user_meals um
     JOIN meals m ON um.meal_id = m.id
     WHERE um.user_id = ?
     ORDER BY um.date DESC, um.id DESC`,
    [userId]
  );
  return rows;
};

const getNutritionSummary = async (userId) => {
  const [[totals]] = await pool.query(
    `SELECT COALESCE(SUM(m.calories), 0) AS caloriesConsumed
     FROM user_meals um
     JOIN meals m ON um.meal_id = m.id
     WHERE um.user_id = ?`,
    [userId]
  );

  const [[today]] = await pool.query(
    `SELECT
      COALESCE(SUM(m.calories), 0) AS caloriesToday,
      COALESCE(SUM(m.protein), 0) AS proteinToday,
      COALESCE(SUM(m.carbs), 0) AS carbsToday,
      COALESCE(SUM(m.fats), 0) AS fatsToday
     FROM user_meals um
     JOIN meals m ON um.meal_id = m.id
     WHERE um.user_id = ? AND um.date = CURDATE()`,
    [userId]
  );

  const [timeline] = await pool.query(
    `SELECT um.date, COALESCE(SUM(m.calories), 0) AS calories
     FROM user_meals um
     JOIN meals m ON um.meal_id = m.id
     WHERE um.user_id = ?
     GROUP BY um.date
     ORDER BY um.date`,
    [userId]
  );

  const [burnedVsConsumed] = await pool.query(
    `SELECT
      d.day AS date,
      COALESCE(w.burned, 0) AS burned,
      COALESCE(m.consumed, 0) AS consumed
     FROM (
      SELECT date AS day FROM workouts WHERE user_id = ?
      UNION
      SELECT date AS day FROM user_meals WHERE user_id = ?
     ) d
     LEFT JOIN (
      SELECT date, SUM(calories) AS burned FROM workouts WHERE user_id = ? GROUP BY date
     ) w ON w.date = d.day
     LEFT JOIN (
      SELECT um.date, SUM(me.calories) AS consumed
      FROM user_meals um
      JOIN meals me ON um.meal_id = me.id
      WHERE um.user_id = ?
      GROUP BY um.date
     ) m ON m.date = d.day
     ORDER BY d.day`,
    [userId, userId, userId, userId]
  );

  return { totals, today, timeline, burnedVsConsumed };
};

module.exports = {
  getMeals,
  addUserMeal,
  getUserMeals,
  getNutritionSummary
};
