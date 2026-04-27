const { getExercises, addExercise } = require("../models/exerciseModel");

const list = async (req, res) => {
  const rows = await getExercises(req.query);
  res.json(rows);
};

const add = async (req, res) => {
  const id = await addExercise(req.body);
  res.status(201).json({ message: "Exercise added", id });
};

module.exports = { list, add };
