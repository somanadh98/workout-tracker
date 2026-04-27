const express = require("express");
const { body, query } = require("express-validator");
const auth = require("../middleware/authMiddleware");
const c = require("../controllers/mealController");
const validate = require("../middleware/validationMiddleware");

const router = express.Router();
router.use(auth);

router.get(
  "/",
  [query("category").optional().isString(), query("search").optional().isString()],
  validate,
  c.listMeals
);
router.get("/history", c.mealHistory);
router.get("/summary", c.nutritionSummary);
router.get("/suggestions", c.mealSuggestions);
router.post(
  "/track",
  [body("meal_id").isInt({ min: 1 }), body("date").isISO8601()],
  validate,
  c.addMealEntry
);
router.post(
  "/",
  [body("meal_id").isInt({ min: 1 }), body("date").isISO8601()],
  validate,
  c.addMealEntry
);

module.exports = router;
