const { stringify } = require("csv-stringify/sync");
const {
  addWorkout,
  updateWorkout,
  deleteWorkout,
  getWorkouts,
  getDashboardStats,
  getWorkoutAnalytics,
  getStreakDays,
  getRecentCategory
} = require("../models/workoutModel");
const { getUserById } = require("../models/userModel");
const { estimateWorkoutCalories } = require("../utils/calculations");

const add = async (req, res) => {
  try {
    const user = await getUserById(req.user.id);
    const calories =
      req.body.calories || estimateWorkoutCalories({ ...req.body, weight: user.weight });
    const id = await addWorkout(req.user.id, { ...req.body, calories });
    res.status(201).json({ message: "Workout added", id, calories });
  } catch (error) {
    res.status(500).json({ message: "Failed to add workout", error: error.message });
  }
};

const list = async (req, res) => {
  try {
    const workouts = await getWorkouts(req.user.id, req.query);
    res.json(workouts);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch workouts", error: error.message });
  }
};

const update = async (req, res) => {
  try {
    const user = await getUserById(req.user.id);
    const calories =
      req.body.calories || estimateWorkoutCalories({ ...req.body, weight: user.weight });
    await updateWorkout(req.params.id, req.user.id, { ...req.body, calories });
    res.json({ message: "Workout updated" });
  } catch (error) {
    res.status(500).json({ message: "Failed to update workout", error: error.message });
  }
};

const remove = async (req, res) => {
  try {
    await deleteWorkout(req.params.id, req.user.id);
    res.json({ message: "Workout deleted" });
  } catch (error) {
    res.status(500).json({ message: "Failed to delete workout", error: error.message });
  }
};

const dashboard = async (req, res) => {
  try {
    const stats = await getDashboardStats(req.user.id);
    const streakDates = await getStreakDays(req.user.id);
    const streak = calculateStreak(streakDates);
    res.json({ ...stats, streak, motivationalMessage: getMotivation(streak) });
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch dashboard", error: error.message });
  }
};

const analytics = async (req, res) => {
  try {
    const workout = await getWorkoutAnalytics(req.user.id);
    res.json(workout);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch analytics", error: error.message });
  }
};

const exportCsv = async (req, res) => {
  try {
    const { from, to } = req.query;
    const workouts = await getWorkouts(req.user.id, { from, to, page: 1, limit: 100000 });
    const csv = stringify(workouts.data, { header: true });
    res.setHeader("Content-Type", "text/csv");
    res.setHeader("Content-Disposition", "attachment; filename=workouts.csv");
    res.send(csv);
  } catch (error) {
    res.status(500).json({ message: "Failed to export CSV", error: error.message });
  }
};

const smartSuggestion = async (req, res) => {
  try {
    const user = await getUserById(req.user.id);
    const recent = await getRecentCategory(req.user.id);

    const fallback = {
      "Weight Loss": "Cardio + full body circuit",
      "Muscle Gain": "Push/Pull hypertrophy split",
      Maintenance: "Moderate full-body strength session"
    };

    const nextWorkoutMap = {
      Push: "Pull day with rows and pull-ups",
      Pull: "Leg day with squats and lunges",
      Legs: "Push day with bench and shoulder press",
      Cardio: "Push day strength session"
    };

    res.json({
      workout: nextWorkoutMap[recent] || fallback[user.goal] || fallback.Maintenance
    });
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch smart suggestion", error: error.message });
  }
};

function calculateStreak(dates) {
  if (!dates.length) return 0;
  const normalized = dates.slice().sort((a, b) => (a > b ? -1 : 1));
  const todayIso = new Date().toISOString().slice(0, 10);
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  const yesterdayIso = yesterday.toISOString().slice(0, 10);

  if (![todayIso, yesterdayIso].includes(normalized[0])) return 0;
  let streak = 1;
  let prev = new Date(normalized[0]);
  for (let i = 1; i < normalized.length; i += 1) {
    const curr = new Date(normalized[i]);
    const diffDays = Math.round((prev - curr) / (1000 * 60 * 60 * 24));
    if (diffDays === 1) {
      streak += 1;
      prev = curr;
    } else {
      break;
    }
  }
  return streak;
}

function getMotivation(streak) {
  if (streak === 0) return "Start strong today and build momentum!";
  if (streak < 4) return "Good consistency. Keep the streak alive!";
  if (streak < 10) return "Great discipline. You are leveling up!";
  return "Unstoppable streak. Stay locked in!";
}

module.exports = { add, list, update, remove, dashboard, analytics, exportCsv, smartSuggestion };
