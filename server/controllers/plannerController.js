const { addPlan, getPlans } = require("../models/plannerModel");

const add = async (req, res) => {
  try {
    const id = await addPlan(req.user.id, req.body);
    res.status(201).json({ message: "Plan created", id });
  } catch (error) {
    res.status(500).json({ message: "Failed to add plan", error: error.message });
  }
};

const list = async (req, res) => {
  try {
    const plans = await getPlans(req.user.id);
    res.json(plans);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch plans", error: error.message });
  }
};

module.exports = { add, list };
