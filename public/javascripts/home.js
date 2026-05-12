// Fetch logged-in user info
fetch("/api/current-user")
  .then(res => res.json())
  .then(user => {
    const navLinks = document.getElementById("navLinks");
    const authSection = document.getElementById("authSection");

    // ---------- DASHBOARD LINK ----------
    if (user && user.id) {
      let dashboardLink = "";

      if (user.role === "student") dashboardLink = "/student";
      if (user.role === "teacher") dashboardLink = "/teacher";
      if (user.role === "admin") dashboardLink = "/admin";

      navLinks.innerHTML += `
        <li>
          <a href="${dashboardLink}">Dashboard</a>
        </li>
      `;

      authSection.innerHTML = `
        <span class="user-name">Hi, ${user.name}</span>
        <a href="/logout" class="logout-btn">Logout</a>
      `;
    }

    // ---------- NOT LOGGED IN ----------
    else {
      authSection.innerHTML = `
        <button class="logout-btn">
          <a href="/signup" style="color:white;text-decoration:none;">Signup</a>
        </button>
        <button class="logout-btn">
          <a href="/login" style="color:white;text-decoration:none;">Login</a>
        </button>
      `;
    }
  });
