const estimateWorkoutCalories = ({ category, duration, weight }) => {
  const metMap = {
    push: 6.0,
    pull: 5.5,
    legs: 6.5,
    cardio: 8.5
  };
  const normalized = (category || "cardio").toLowerCase();
  const met = metMap[normalized] || 6.0;
  const bodyWeight = Number(weight) || 70;
  const mins = Number(duration) || 30;

  return Math.round((met * 3.5 * bodyWeight * mins) / 200);
};

const getBmiDetails = (weightKg, heightCm) => {
  const h = Number(heightCm) / 100;
  const w = Number(weightKg);
  if (!h || !w) return { bmi: 0, category: "Unknown" };

  const bmi = Number((w / (h * h)).toFixed(2));
  let category = "Normal";
  if (bmi < 18.5) category = "Underweight";
  else if (bmi >= 25) category = "Overweight";

  return { bmi, category };
};

module.exports = {
  estimateWorkoutCalories,
  getBmiDetails
};
