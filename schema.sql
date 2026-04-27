CREATE DATABASE IF NOT EXISTS fitness_tracker;
USE fitness_tracker;

CREATE TABLE IF NOT EXISTS users (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(120) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  goal ENUM('Weight Loss', 'Muscle Gain', 'Maintenance') DEFAULT 'Maintenance',
  height DECIMAL(5,2) DEFAULT 0,
  weight DECIMAL(5,2) DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS workouts (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT NOT NULL,
  exercise VARCHAR(120) NOT NULL,
  category ENUM('Push', 'Pull', 'Legs', 'Cardio') DEFAULT 'Push',
  sets INT DEFAULT 0,
  reps INT DEFAULT 0,
  weight DECIMAL(8,2) DEFAULT 0,
  duration INT DEFAULT 0,
  calories DECIMAL(10,2) DEFAULT 0,
  date DATE NOT NULL,
  notes TEXT NULL,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS exercises (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(120) NOT NULL,
  category ENUM('Push', 'Pull', 'Legs', 'Cardio') DEFAULT 'Push'
);

CREATE TABLE IF NOT EXISTS meals (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(120) NOT NULL,
  category ENUM('Breakfast', 'Lunch', 'Snacks', 'Dinner') NOT NULL,
  calories INT NOT NULL,
  protein DECIMAL(6,2) DEFAULT 0,
  carbs DECIMAL(6,2) DEFAULT 0,
  fats DECIMAL(6,2) DEFAULT 0
);

CREATE TABLE IF NOT EXISTS user_meals (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT NOT NULL,
  meal_id INT NOT NULL,
  date DATE NOT NULL,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (meal_id) REFERENCES meals(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS goals (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT NOT NULL,
  type VARCHAR(100) NOT NULL,
  target_value DECIMAL(10,2) NOT NULL,
  current_value DECIMAL(10,2) DEFAULT 0,
  UNIQUE KEY uniq_user_goal_type (user_id, type),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS planner (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT NOT NULL,
  day ENUM('Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday') NOT NULL,
  planned_workout VARCHAR(255) NOT NULL,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

INSERT INTO exercises (name, category) VALUES
('Bench Press', 'Push'),
('Overhead Press', 'Push'),
('Pull Ups', 'Pull'),
('Barbell Row', 'Pull'),
('Squats', 'Legs'),
('Lunges', 'Legs'),
('Running', 'Cardio'),
('Cycling', 'Cardio')
ON DUPLICATE KEY UPDATE name = VALUES(name);

INSERT INTO meals (name, category, calories, protein, carbs, fats) VALUES
('Oats with Banana', 'Breakfast', 320, 12, 55, 6),
('Chicken Rice Bowl', 'Lunch', 620, 42, 65, 15),
('Nuts Mix', 'Snacks', 220, 8, 10, 18),
('Grilled Fish with Veggies', 'Dinner', 500, 40, 20, 22)
ON DUPLICATE KEY UPDATE name = VALUES(name);
