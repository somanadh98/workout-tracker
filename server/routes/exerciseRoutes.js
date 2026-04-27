const express = require("express");
const { body, query } = require("express-validator");
const auth = require("../middleware/authMiddleware");
const c = require("../controllers/exerciseController");
const validate = require("../middleware/validationMiddleware");

const router = express.Router();
router.use(auth);
router.get(
  "/",
  [query("category").optional().isString(), query("search").optional().isString()],
  validate,
  c.list
);
router.post(
  "/",
  [body("name").trim().notEmpty(), body("category").isIn(["Push", "Pull", "Legs", "Cardio"])],
  validate,
  c.add
);

module.exports = router;
