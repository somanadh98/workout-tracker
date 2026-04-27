const API = "/api";
const token = localStorage.getItem("token");
if (!token) window.location.href = "/";

let calorieChart;
let volumeChart;
let frequencyChart;
let categoryChart;
let workouts = [];
let currentPage = 1;
let totalPages = 1;

const headers = {
  "Content-Type": "application/json",
  Authorization: `Bearer ${token}`
};

const cards = document.getElementById("cards");
const workoutTableBody = document.querySelector("#workoutTable tbody");
const mealSelect = document.getElementById("mealSelect");

const today = new Date().toISOString().slice(0, 10);
document.getElementById("wDate").value = today;
document.getElementById("mDate").value = today;
document.getElementById("exportFrom").value = today;
document.getElementById("exportTo").value = today;

document.getElementById("logoutBtn").onclick = () => {
  localStorage.clear();
  window.location.href = "/";
};

document.getElementById("themeToggle").onclick = () => {
  document.body.classList.toggle("theme-light");
};

document.getElementById("workoutForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const payload = {
    exercise: el("exercise").value,
    category: el("category").value,
    sets: Number(el("sets").value),
    reps: Number(el("reps").value),
    weight: Number(el("weightL").value),
    duration: Number(el("duration").value),
    date: el("wDate").value,
    notes: el("notes").value
  };
  const workoutId = el("workoutId").value;
  await fetch(`${API}/workouts${workoutId ? `/${workoutId}` : ""}`, {
    method: workoutId ? "PUT" : "POST",
    headers,
    body: JSON.stringify(payload)
  });
  resetWorkoutForm();
  await loadAll();
});

document.getElementById("mealForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  await fetch(`${API}/meals/track`, {
    method: "POST",
    headers,
    body: JSON.stringify({ meal_id: Number(mealSelect.value), date: el("mDate").value })
  });
  await loadAll();
});

document.getElementById("goalForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  await fetch(`${API}/goals`, {
    method: "POST",
    headers,
    body: JSON.stringify({
      type: el("goalType").value,
      target_value: Number(el("targetValue").value),
      current_value: Number(el("currentValue").value)
    })
  });
  await loadGoals();
});

document.getElementById("planForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  await fetch(`${API}/planner`, {
    method: "POST",
    headers,
    body: JSON.stringify({
      day: el("planDay").value,
      planned_workout: el("plannedWorkout").value
    })
  });
  await loadPlans();
});

document.getElementById("searchWorkout").addEventListener("input", () => {
  renderWorkoutTable(
    workouts.filter((w) =>
      w.exercise.toLowerCase().includes(el("searchWorkout").value.toLowerCase())
    )
  );
});

document.getElementById("exportBtn").onclick = async () => {
  const from = el("exportFrom").value;
  const to = el("exportTo").value;
  const res = await fetch(`${API}/workouts/export/csv`, {
    method: "GET",
    headers: { Authorization: `Bearer ${token}` }
  });
  const q = new URLSearchParams({ from, to });
  const ranged = await fetch(`${API}/workouts/export/csv?${q.toString()}`, {
    headers: { Authorization: `Bearer ${token}` }
  });
  const blob = await (ranged.ok ? ranged : res).blob();
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "workouts.csv";
  a.click();
  URL.revokeObjectURL(url);
};

document.getElementById("cancelEditBtn").onclick = resetWorkoutForm;
document.getElementById("prevPage").onclick = async () => {
  if (currentPage > 1) {
    currentPage -= 1;
    await loadWorkouts();
  }
};
document.getElementById("nextPage").onclick = async () => {
  if (currentPage < totalPages) {
    currentPage += 1;
    await loadWorkouts();
  }
};

async function loadAll() {
  const [dashboard, analytics, mealSummary] = await Promise.all([
    get("/workouts/dashboard/summary"),
    get("/workouts/analytics"),
    get("/meals/summary")
  ]);

  renderCards(dashboard, mealSummary);
  await loadWorkouts();
  renderCharts(analytics, mealSummary.burnedVsConsumed || []);
  await Promise.all([loadMeals(), loadGoals(), loadPlans(), loadSuggestions()]);
  mockReminder(dashboard.streak);
}

async function loadWorkouts() {
  const search = el("searchWorkout").value.trim();
  const response = await get(`/workouts?page=${currentPage}&limit=10&search=${encodeURIComponent(search)}`);
  workouts = response.data || [];
  totalPages = response.pagination?.totalPages || 1;
  renderWorkoutTable(workouts);
  el("pageInfo").textContent = `Page ${currentPage} of ${totalPages}`;
}

async function loadMeals() {
  const meals = await get("/meals");
  mealSelect.innerHTML = meals.map((m) => `<option value="${m.id}">${m.name} (${m.calories} kcal)</option>`).join("");
}

async function loadGoals() {
  const goals = await get("/goals");
  el("goalList").innerHTML = goals
    .map((g) => `<li>${g.type}: ${g.current_value} / ${g.target_value}</li>`)
    .join("");
}

async function loadPlans() {
  const plans = await get("/planner");
  el("planList").innerHTML = plans
    .map((p) => `<li>${p.day}: ${p.planned_workout}</li>`)
    .join("");
}

async function loadSuggestions() {
  const [w, m] = await Promise.all([get("/workouts/smart-suggestion"), get("/meals/suggestions")]);
  el("workoutSuggestion").textContent = `Smart workout: ${w.workout}`;
  el("mealSuggestion").textContent = `Meal ideas: ${(m.meals || []).join(", ")}`;
}

function renderCards(dashboard, mealSummary) {
  cards.innerHTML = `
    <div class="metric"><strong>Total Workouts</strong><div>${dashboard.totals.totalWorkouts}</div></div>
    <div class="metric"><strong>Calories Burned</strong><div>${dashboard.totals.caloriesBurned}</div></div>
    <div class="metric"><strong>Calories Consumed</strong><div>${mealSummary.totals.caloriesConsumed}</div></div>
    <div class="metric"><strong>Active Streak</strong><div>${dashboard.streak} days</div></div>
    <div class="metric"><strong>Today Summary</strong><div>${dashboard.todayWorkout.workoutsToday} workouts</div></div>
    <div class="metric"><strong>Motivation</strong><div>${dashboard.motivationalMessage}</div></div>
  `;
}

function renderWorkoutTable(data) {
  workoutTableBody.innerHTML = data
    .map(
      (w) => `<tr>
        <td>${w.date.slice(0, 10)}</td>
        <td>${w.exercise}</td>
        <td>${w.category}</td>
        <td>${w.calories}</td>
        <td>
          <button onclick="editWorkout(${w.id})">Edit</button>
          <button class="danger" onclick="deleteWorkout(${w.id})">Delete</button>
        </td>
      </tr>`
    )
    .join("");
}

window.deleteWorkout = async (id) => {
  await fetch(`${API}/workouts/${id}`, { method: "DELETE", headers });
  await loadWorkouts();
};

window.editWorkout = (id) => {
  const w = workouts.find((x) => x.id === id);
  if (!w) return;
  el("workoutId").value = w.id;
  el("exercise").value = w.exercise;
  el("category").value = w.category;
  el("sets").value = w.sets;
  el("reps").value = w.reps;
  el("weightL").value = w.weight;
  el("duration").value = w.duration;
  el("wDate").value = w.date.slice(0, 10);
  el("notes").value = w.notes || "";
  el("workoutFormTitle").textContent = "Edit Workout";
  el("saveWorkoutBtn").textContent = "Update Workout";
  el("cancelEditBtn").classList.remove("hidden");
};

function renderCharts(analytics, burnedVsConsumed) {
  const calorieCtx = document.getElementById("calorieChart");
  const frequencyCtx = document.getElementById("frequencyChart");
  const categoryCtx = document.getElementById("categoryChart");
  const volumeCtx = document.getElementById("volumeChart");
  if (calorieChart) calorieChart.destroy();
  if (frequencyChart) frequencyChart.destroy();
  if (categoryChart) categoryChart.destroy();
  if (volumeChart) volumeChart.destroy();

  calorieChart = new Chart(calorieCtx, {
    type: "line",
    data: {
      labels: burnedVsConsumed.map((x) => x.date.slice(0, 10)),
      datasets: [
        {
          label: "Calories Burned",
          data: burnedVsConsumed.map((x) => x.burned),
          borderColor: "#2ea043"
        },
        {
          label: "Calories Consumed",
          data: burnedVsConsumed.map((x) => x.consumed),
          borderColor: "#58a6ff"
        }
      ]
    }
  });

  frequencyChart = new Chart(frequencyCtx, {
    type: "bar",
    data: {
      labels: analytics.frequency.map((x) => x.week),
      datasets: [{ label: "Weekly Workout Frequency", data: analytics.frequency.map((x) => x.count) }]
    }
  });

  categoryChart = new Chart(categoryCtx, {
    type: "pie",
    data: {
      labels: analytics.categoryDistribution.map((x) => x.category),
      datasets: [{ data: analytics.categoryDistribution.map((x) => x.count) }]
    }
  });

  volumeChart = new Chart(volumeCtx, {
    type: "bar",
    data: {
      labels: analytics.strengthProgress.map((x) => x.date.slice(0, 10)),
      datasets: [
        {
          label: "Weight Lifted Volume",
          data: analytics.strengthProgress.map((x) => x.totalVolume),
          backgroundColor: "#2ea043"
        }
      ]
    }
  });
}

function mockReminder(streak) {
  const text =
    streak === 0 ? "Time for workout. Build your streak today!" : "Do not miss your streak today.";
  setTimeout(() => {
    alert(text);
  }, 1500);
}

function el(id) {
  return document.getElementById(id);
}

function resetWorkoutForm() {
  el("workoutForm").reset();
  el("workoutId").value = "";
  el("wDate").value = today;
  el("workoutFormTitle").textContent = "Add Workout";
  el("saveWorkoutBtn").textContent = "Save Workout";
  el("cancelEditBtn").classList.add("hidden");
}

async function get(endpoint) {
  const res = await fetch(`${API}${endpoint}`, { headers });
  return res.json();
}

loadAll();
