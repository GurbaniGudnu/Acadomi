document.addEventListener("DOMContentLoaded", async () => {

    const studentSelect = document.getElementById("studentSelect");

    // 🔥 Load students
    const res = await fetch("/api/students");
    const students = await res.json();

    studentSelect.innerHTML = "";

    students.forEach(s => {
        studentSelect.innerHTML += `
            <option value="${s._id}">
                ${s.name}
            </option>
        `;
    });

});


// 🔥 Submit marks
document.getElementById("marksForm")
.addEventListener("submit", async function(e) {

    e.preventDefault();

    const studentId = document.getElementById("studentSelect").value;
    const subject = document.getElementById("subject").value;
    const score = document.getElementById("score").value;

    await fetch("/api/marks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            studentId,
            subject,
            score
        })
    });

    alert("Marks uploaded successfully ✅");

    document.getElementById("marksForm").reset();
});
