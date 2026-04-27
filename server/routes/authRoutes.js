const express = require("express");
const { body } = require("express-validator");
const { register, login, profile, updateProfile } = require("../controllers/authController");
const validate = require("../middleware/validationMiddleware");
const auth = require("../middleware/authMiddleware");

const router = express.Router();

router.post(
  "/register",
  [
    body("name").trim().notEmpty(),
    body("email").isEmail(),
    body("password").isLength({ min: 6 }),
    body("goal").optional().isString(),
    body("height").optional().isNumeric(),
    body("weight").optional().isNumeric()
  ],
  validate,
  register
);

router.post("/login", [body("email").isEmail(), body("password").notEmpty()], validate, login);
router.get("/profile", auth, profile);
router.put(
  "/profile",
  auth,
  [
    body("name").trim().notEmpty(),
    body("goal").isIn(["Weight Loss", "Muscle Gain", "Maintenance"]),
    body("height").isFloat({ min: 1 }),
    body("weight").isFloat({ min: 1 })
  ],
  validate,
  updateProfile
);

module.exports = router;
