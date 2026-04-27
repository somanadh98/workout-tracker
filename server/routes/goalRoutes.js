const express = require("express");
const { body } = require("express-validator");
const auth = require("../middleware/authMiddleware");
const c = require("../controllers/goalController");
const validate = require("../middleware/validationMiddleware");

const router = express.Router();
router.use(auth);
router.get("/", c.listGoals);
router.post(
  "/",
  [
    body("type").isIn(["weight_target", "strength_target"]),
    body("target_value").isFloat({ min: 0 }),
    body("current_value").isFloat({ min: 0 })
  ],
  validate,
  c.saveGoal
);

module.exports = router;
