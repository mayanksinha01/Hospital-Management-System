// public/js/login.js

document.getElementById("loginForm")?.addEventListener("submit", async (e) => {
  e.preventDefault();

  const email = document.getElementById("email").value.trim();
  const password = document.getElementById("password").value.trim();

  if (!email || !password) {
    alert("Please enter both email and password!");
    return;
  }

  try {
    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ email, password }),
    });

    const data = await res.json();

    if (!res.ok) {
      alert(data.error || "Invalid credentials");
      return;
    }

    // ✅ Save user info and token in localStorage
    localStorage.setItem("authToken", data.token);
    localStorage.setItem("userRole", data.user.role);
    localStorage.setItem("userName", data.user.name);
    localStorage.setItem("userId", data.user.id);

    // ✅ Redirect to dashboard
    window.location.href = "/dashboard.html";
  } catch (err) {
    console.error("Login error:", err);
    alert("Something went wrong. Try again.");
  }
});
