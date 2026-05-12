const params = new URLSearchParams(window.location.search);
const classroomId = params.get("classroomId");

fetch("/api/students")
.then(res => res.json())
.then(students => {

    const container = document.getElementById("studentsContainer");
    container.innerHTML = "";

    students.forEach(s => {
        container.innerHTML += `
            <label class="student-card">
                <input type="checkbox" value="${s._id}" />

                <div class="student-info">
                    <h3>${s.name}</h3>
                    <p class="email">${s.email}</p>

                    <div class="meta">
                        <span>Semester: ${s.semester || "—"}</span>
                        <span>Dept: ${s.department || "—"}</span>
                    </div>
                </div>
            </label>
        `;
    });
});


document.getElementById("enrollForm").addEventListener("submit", async (e) => {
    e.preventDefault();

    const checked = [...document.querySelectorAll("input[type=checkbox]:checked")]
        .map(cb => cb.value);

    await fetch(`/api/classroom/${classroomId}/students`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ studentIds: checked })
    });

    // ✅ go back to teacher dashboard
    window.location.href = "/teacher";
});