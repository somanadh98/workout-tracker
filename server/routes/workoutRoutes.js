const express = require("express");
const { body, query, param } = require("express-validator");
const auth = require("../middleware/authMiddleware");
const c = require("../controllers/workoutController");
const validate = require("../middleware/validationMiddleware");

const router = express.Router();

router.use(auth);
router.get(
  "/",
  [
    query("page").optional().isInt({ min: 1 }),
    query("limit").optional().isInt({ min: 1, max: 100 }),
    query("from").optional().isISO8601(),
    query("to").optional().isISO8601()
  ],
  validate,
  c.list
);
router.post(
  "/",
  [
    body("exercise").trim().notEmpty(),
    body("category").isIn(["Push", "Pull", "Legs", "Cardio"]),
    body("sets").isInt({ min: 1 }),
    body("reps").isInt({ min: 1 }),
    body("weight").isFloat({ min: 0 }),
    body("duration").isInt({ min: 1 }),
    body("calories").optional().isFloat({ min: 0 }),
    body("date").isISO8601(),
    body("notes").optional().isString()
  ],
  validate,
  c.add
);
router.get("/dashboard/summary", c.dashboard);
router.get("/analytics", c.analytics);
router.get("/export/csv", c.exportCsv);
router.get("/smart-suggestion", c.smartSuggestion);
router.put(
  "/:id",
  [
    param("id").isInt({ min: 1 }),
    body("exercise").trim().notEmpty(),
    body("category").isIn(["Push", "Pull", "Legs", "Cardio"]),
    body("sets").isInt({ min: 1 }),
    body("reps").isInt({ min: 1 }),
    body("weight").isFloat({ min: 0 }),
    body("duration").isInt({ min: 1 }),
    body("calories").optional().isFloat({ min: 0 }),
    body("date").isISO8601(),
    body("notes").optional().isString()
  ],
  validate,
  c.update
);
router.delete("/:id", [param("id").isInt({ min: 1 })], validate, c.remove);

module.exports = router;
