const { setGoal, getGoals } = require("../models/goalModel");

const saveGoal = async (req, res) => {
  try {
    await setGoal(req.user.id, req.body);
    res.json({ message: "Goal updated" });
  } catch (error) {
    res.status(500).json({ message: "Failed to save goal", error: error.message });
  }
};

const listGoals = async (req, res) => {
  try {
    const goals = await getGoals(req.user.id);
    res.json(goals);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch goals", error: error.message });
  }
};

module.exports = { saveGoal, listGoals };
