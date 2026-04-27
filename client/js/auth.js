const API = "/api";
let mode = "login";

const loginTab = document.getElementById("loginTab");
const registerTab = document.getElementById("registerTab");
const authForm = document.getElementById("authForm");
const msg = document.getElementById("authMsg");

const optionalFields = ["nameWrap", "goalWrap", "heightWrap", "weightWrap"];

loginTab.onclick = () => setMode("login");
registerTab.onclick = () => setMode("register");

function setMode(next) {
  mode = next;
  loginTab.classList.toggle("active", mode === "login");
  registerTab.classList.toggle("active", mode === "register");
  optionalFields.forEach((id) => {
    document.getElementById(id).classList.toggle("hidden", mode !== "register");
  });
}

authForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  msg.textContent = "";
  const body =
    mode === "register"
      ? {
          name: document.getElementById("name").value.trim(),
          goal: document.getElementById("goal").value,
          height: Number(document.getElementById("height").value || 0),
          weight: Number(document.getElementById("weight").value || 0),
          email: document.getElementById("email").value.trim(),
          password: document.getElementById("password").value
        }
      : {
          email: document.getElementById("email").value.trim(),
          password: document.getElementById("password").value
        };

  const endpoint = mode === "register" ? "/auth/register" : "/auth/login";

  try {
    const res = await fetch(`${API}${endpoint}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body)
    });
    const data = await res.json();

    if (!res.ok) {
      msg.textContent =
        data.message || data.errors?.[0]?.msg || `${mode === "register" ? "Registration" : "Login"} failed`;
      return;
    }

    localStorage.setItem("token", data.token);
    localStorage.setItem("user", JSON.stringify(data.user));
    msg.textContent = mode === "register" ? "Registration successful. Redirecting..." : "Login successful.";
    window.location.href = "/dashboard.html";
  } catch (error) {
    console.error(error);
    msg.textContent = `Request failed: ${error.message}`;
  }
});
