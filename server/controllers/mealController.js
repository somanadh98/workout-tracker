const { getMeals, addUserMeal, getUserMeals, getNutritionSummary } = require("../models/mealModel");
const { getUserById } = require("../models/userModel");

const listMeals = async (req, res) => {
  try {
    const meals = await getMeals(req.query);
    res.json(meals);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch meals", error: error.message });
  }
};

const addMealEntry = async (req, res) => {
  try {
    const id = await addUserMeal(req.user.id, req.body.meal_id, req.body.date);
    res.status(201).json({ message: "Meal tracked", id });
  } catch (error) {
    res.status(500).json({ message: "Failed to track meal", error: error.message });
  }
};

const mealHistory = async (req, res) => {
  try {
    const rows = await getUserMeals(req.user.id);
    res.json(rows);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch meal history", error: error.message });
  }
};

const nutritionSummary = async (req, res) => {
  try {
    const summary = await getNutritionSummary(req.user.id);
    res.json(summary);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch nutrition summary", error: error.message });
  }
};

const mealSuggestions = async (req, res) => {
  try {
    const user = await getUserById(req.user.id);
    const summary = await getNutritionSummary(req.user.id);
    const proteinGap = Math.max(0, (user.weight || 70) * 1.6 - Number(summary.today.proteinToday || 0));
    const calorieGap =
      user.goal === "Weight Loss"
        ? 1800 - Number(summary.today.caloriesToday || 0)
        : user.goal === "Muscle Gain"
          ? 2600 - Number(summary.today.caloriesToday || 0)
          : 2200 - Number(summary.today.caloriesToday || 0);

    const suggestions = proteinGap > 25
      ? ["Egg whites with toast", "Chicken salad bowl"]
      : calorieGap < 0
        ? ["Greek yogurt bowl", "Lentil soup"]
        : ["Rice + lean protein", "Protein smoothie with oats"];

    res.json({ goal: user.goal, proteinGap, calorieGap, meals: suggestions });
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch meal suggestions", error: error.message });
  }
};

module.exports = {
  listMeals,
  addMealEntry,
  mealHistory,
  nutritionSummary,
  mealSuggestions
};
