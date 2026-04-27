const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const { createUser, getUserByEmail, getUserById, updateUserProfile } = require("../models/userModel");
const { getBmiDetails } = require("../utils/calculations");

const signToken = (user) =>
  jwt.sign({ id: user.id, email: user.email }, process.env.JWT_SECRET, {
    expiresIn: "7d"
  });

const register = async (req, res) => {
  try {
    const { name, email, password, goal, height, weight } = req.body;
    const existing = await getUserByEmail(email);
    if (existing) return res.status(409).json({ message: "Email already in use" });

    const hashedPassword = await bcrypt.hash(password, 10);
    const userId = await createUser({ name, email, password: hashedPassword, goal, height, weight });
    const token = signToken({ id: userId, email });
    return res.status(201).json({ token, user: { id: userId, name, email, goal, height, weight } });
  } catch (error) {
    if (error.code === "ER_DUP_ENTRY") {
      return res.status(400).json({ message: "Email already exists" });
    }
    return res.status(500).json({ message: "Registration failed", error: error.message });
  }
};

const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await getUserByEmail(email);
    if (!user) return res.status(401).json({ message: "Invalid credentials" });

    const ok = await bcrypt.compare(password, user.password);
    if (!ok) return res.status(401).json({ message: "Invalid credentials" });

    const token = signToken(user);
    return res.json({
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        goal: user.goal,
        height: user.height,
        weight: user.weight
      }
    });
  } catch (error) {
    return res.status(500).json({ message: "Login failed", error: error.message });
  }
};

const profile = async (req, res) => {
  const user = await getUserById(req.user.id);
  const bmi = getBmiDetails(user.weight, user.height);
  return res.json({ ...user, bmi });
};

const updateProfile = async (req, res) => {
  await updateUserProfile(req.user.id, req.body);
  const user = await getUserById(req.user.id);
  const bmi = getBmiDetails(user.weight, user.height);
  return res.json({ message: "Profile updated", user: { ...user, bmi } });
};

module.exports = { register, login, profile, updateProfile };
