const express = require("express");
const { body } = require("express-validator");
const auth = require("../middleware/authMiddleware");
const c = require("../controllers/plannerController");
const validate = require("../middleware/validationMiddleware");

const router = express.Router();
router.use(auth);
router.get("/", c.list);
router.post(
  "/",
  [
    body("day").isIn(["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"]),
    body("planned_workout").trim().notEmpty()
  ],
  validate,
  c.add
);

module.exports = router;
