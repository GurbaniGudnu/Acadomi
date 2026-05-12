document.addEventListener("DOMContentLoaded", () => {

  fetch("/api/admin/dashboard")
    .then(res => res.json())
    .then(data => {

      // 🔹 BASIC INFO
      document.getElementById("welcomeText").innerText =
        `Welcome, ${data.user.name}`;

      document.getElementById("totalStudents").innerText = data.totalStudents;
      document.getElementById("totalTeachers").innerText = data.totalTeachers;
      document.getElementById("activeClassrooms").innerText = data.activeClassrooms;

      // 🔹 SYSTEM LOGS
      const logsDiv = document.getElementById("logsContainer");

      if (!logsDiv) {
        console.error("logsContainer not found in HTML");
        return;
      }

      logsDiv.innerHTML = "";

      if (data.logs.length === 0) {
        logsDiv.innerHTML = "<p style='opacity:0.7;'>No system activity yet</p>";
        return;
      }

      data.logs.forEach(log => {
        const div = document.createElement("div");
        div.className = "log-row";

        div.innerHTML = `
  <div class="log-time">[${new Date(log.createdAt).toTimeString().slice(0,8)}]</div>
  <div class="log-message">${log.title}</div>
  <div class="log-user">${log.userEmail || "System"}</div>
`;


        logsDiv.appendChild(div);
      });
    })
    .catch(err => console.error("Admin dashboard error:", err));
});
