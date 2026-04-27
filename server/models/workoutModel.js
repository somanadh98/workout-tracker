const pool = require("../config/db");

const addWorkout = async (userId, data) => {
  const [result] = await pool.query(
    `INSERT INTO workouts (user_id, exercise, category, sets, reps, weight, duration, calories, date, notes)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      userId,
      data.exercise,
      data.category,
      data.sets,
      data.reps,
      data.weight,
      data.duration,
      data.calories,
      data.date,
      data.notes || null
    ]
  );
  return result.insertId;
};

const updateWorkout = async (id, userId, data) => {
  await pool.query(
    `UPDATE workouts
     SET exercise = ?, category = ?, sets = ?, reps = ?, weight = ?, duration = ?, calories = ?, date = ?, notes = ?
     WHERE id = ? AND user_id = ?`,
    [
      data.exercise,
      data.category,
      data.sets,
      data.reps,
      data.weight,
      data.duration,
      data.calories,
      data.date,
      data.notes || null,
      id,
      userId
    ]
  );
};

const deleteWorkout = async (id, userId) => {
  await pool.query("DELETE FROM workouts WHERE id = ? AND user_id = ?", [id, userId]);
};

const getWorkouts = async (userId, { from, to, category, search, page = 1, limit = 10 }) => {
  let query = "SELECT * FROM workouts WHERE user_id = ?";
  const params = [userId];

  if (from) {
    query += " AND date >= ?";
    params.push(from);
  }
  if (to) {
    query += " AND date <= ?";
    params.push(to);
  }
  if (category) {
    query += " AND category = ?";
    params.push(category);
  }
  if (search) {
    query += " AND exercise LIKE ?";
    params.push(`%${search}%`);
  }

  const countQuery = query.replace("SELECT *", "SELECT COUNT(*) AS total");
  const [[countRow]] = await pool.query(countQuery, params);

  const safePage = Math.max(Number(page) || 1, 1);
  const safeLimit = Math.max(Number(limit) || 10, 1);
  const offset = (safePage - 1) * safeLimit;

  query += " ORDER BY date DESC, id DESC LIMIT ? OFFSET ?";
  const [rows] = await pool.query(query, [...params, safeLimit, offset]);
  return {
    data: rows,
    pagination: {
      page: safePage,
      limit: safeLimit,
      total: countRow.total,
      totalPages: Math.max(Math.ceil(countRow.total / safeLimit), 1)
    }
  };
};

const getDashboardStats = async (userId) => {
  const [[totals]] = await pool.query(
    `SELECT
      COUNT(*) AS totalWorkouts,
      COALESCE(SUM(calories), 0) AS caloriesBurned
     FROM workouts
     WHERE user_id = ?`,
    [userId]
  );

  const [[todayWorkout]] = await pool.query(
    `SELECT
      COUNT(*) AS workoutsToday,
      COALESCE(SUM(calories), 0) AS caloriesBurnedToday
     FROM workouts
     WHERE user_id = ? AND date = CURDATE()`,
    [userId]
  );

  return { totals, todayWorkout };
};

const getWorkoutAnalytics = async (userId) => {
  const [strengthProgress] = await pool.query(
    `SELECT date, SUM(weight * sets * reps) AS totalVolume
     FROM workouts
     WHERE user_id = ?
     GROUP BY date
     ORDER BY date`,
    [userId]
  );

  const [frequency] = await pool.query(
    `SELECT DATE_FORMAT(date, '%Y-%u') AS week, COUNT(*) AS count
     FROM workouts
     WHERE user_id = ?
     GROUP BY DATE_FORMAT(date, '%Y-%u')
     ORDER BY week`,
    [userId]
  );

  const [categoryDistribution] = await pool.query(
    `SELECT category, COUNT(*) AS count
     FROM workouts
     WHERE user_id = ?
     GROUP BY category
     ORDER BY count DESC`,
    [userId]
  );

  const [prs] = await pool.query(
    `SELECT exercise, MAX(weight) AS personalRecord
     FROM workouts
     WHERE user_id = ?
     GROUP BY exercise
     ORDER BY personalRecord DESC`,
    [userId]
  );

  return { strengthProgress, frequency, categoryDistribution, prs };
};

const getStreakDays = async (userId) => {
  const [rows] = await pool.query(
    "SELECT DISTINCT date FROM workouts WHERE user_id = ? ORDER BY date DESC",
    [userId]
  );
  return rows.map((r) => r.date.toISOString().slice(0, 10));
};

const getRecentCategory = async (userId) => {
  const [rows] = await pool.query(
    "SELECT category FROM workouts WHERE user_id = ? ORDER BY date DESC, id DESC LIMIT 1",
    [userId]
  );
  return rows[0]?.category || null;
};

module.exports = {
  addWorkout,
  updateWorkout,
  deleteWorkout,
  getWorkouts,
  getDashboardStats,
  getWorkoutAnalytics,
  getStreakDays,
  getRecentCategory
};
