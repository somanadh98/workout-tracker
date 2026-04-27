require("dotenv").config();
const express = require("express");
const cors = require("cors");
const path = require("path");
const pool = require("./config/db");
const authMiddleware = require("./middleware/authMiddleware");
const authRoutes = require("./routes/authRoutes");
const workoutRoutes = require("./routes/workoutRoutes");
const exerciseRoutes = require("./routes/exerciseRoutes");
const mealRoutes = require("./routes/mealRoutes");
const goalRoutes = require("./routes/goalRoutes");
const plannerRoutes = require("./routes/plannerRoutes");
const workoutController = require("./controllers/workoutController");

const app = express();
app.use(cors());
app.use(express.json());
app.use((req, _res, next) => {
  console.log(`[API] ${req.method} ${req.originalUrl}`);
  next();
});

app.use("/api/auth", authRoutes);
app.use("/api/workouts", workoutRoutes);
app.use("/api/exercises", exerciseRoutes);
app.use("/api/meals", mealRoutes);
app.use("/api/goals", goalRoutes);
app.use("/api/planner", plannerRoutes);
app.get("/api/dashboard", authMiddleware, workoutController.dashboard);

app.use((err, req, res, next) => {
  if (res.headersSent) return next(err);
  console.error(err);
  return res.status(500).json({ message: "Internal server error" });
});

app.use("/", express.static(path.join(__dirname, "..", "client")));

app.get("/api/health", (_, res) => {
  res.json({ ok: true, service: "fitness-tracker-api" });
});

const BASE_PORT = Number(process.env.PORT) || 5000;
const MAX_PORT_ATTEMPTS = 10;
const DB_RETRY_ATTEMPTS = 5;

async function verifyDatabaseConnection() {
  for (let i = 1; i <= DB_RETRY_ATTEMPTS; i += 1) {
    try {
      await pool.query("SELECT 1");
      console.log("[DB] Connected successfully.");
      return;
    } catch (error) {
      console.error(`[DB] Connection attempt ${i}/${DB_RETRY_ATTEMPTS} failed: ${error.message}`);
      if (i === DB_RETRY_ATTEMPTS) throw error;
      await new Promise((resolve) => setTimeout(resolve, 2000));
    }
  }
}

function listenWithFallback(startPort) {
  return new Promise((resolve, reject) => {
    const attempt = (port, attemptsLeft) => {
      const server = app.listen(port);
      server.once("listening", () => resolve({ server, port }));
      server.once("error", (error) => {
        if (error.code === "EADDRINUSE" && attemptsLeft > 0) {
          console.warn(`[SERVER] Port ${port} is busy, trying ${port + 1}...`);
          attempt(port + 1, attemptsLeft - 1);
          return;
        }
        reject(error);
      });
    };
    attempt(startPort, MAX_PORT_ATTEMPTS - 1);
  });
}

async function startServer() {
  try {
    await verifyDatabaseConnection();
    const { port } = await listenWithFallback(BASE_PORT);
    console.log(`[SERVER] Running on http://localhost:${port}`);
  } catch (error) {
    console.error("[SERVER] Failed to start:", error.message);
    process.exit(1);
  }
}

startServer();
