fetch("/api/teacher/dashboard")
  .then(res => res.json())
  .then(data => {

    // Teacher name
    document.getElementById("teacherName").textContent = data.name;

    // Attendance
    document.getElementById("todayRate").textContent =
        data.todayRate + "%";

    document.getElementById("absentToday").textContent =
        data.absentToday;

    document.getElementById("classesNeedAttention").textContent =
        data.classesNeedAttention;


   // Classrooms
const container = document.getElementById("classroomsContainer");
container.innerHTML = "";

if (!data.classrooms || data.classrooms.length === 0) {
    document.getElementById("noClassrooms").style.display = "block";
} else {
    data.classrooms.forEach(c => {
    container.innerHTML += `
        <div class="classroom-card">
            
            <div class="category-pill">
                ${c.category || "General"}
            </div>

            <h2 class="subject-name">
                ${c.subject}
            </h2>

            <p class="strength">
                Strength: <span>${c.students.length}</span>
            </p>

            <a href="/enrollStudents.html?classroomId=${c._id}">
                <button class="enroll-btn">
                    Enroll Students
                </button>
            </a>

        </div>
    `;
});

}


    // Marks Summary
    const marksContainer = document.getElementById("marksSection");
    marksContainer.innerHTML = "";

    data.marksSummary.forEach(m => {
        marksContainer.innerHTML += `
          <div class="progress-group">
            <p>
              <span>${m.subject}</span>
              <span>${m.avg}%</span>
            </p>
            <div class="bar">
              <div style="width:${m.avg}%"></div>
            </div>
          </div>
        `;
    });

    // ✅ CIRCLE CODE MUST BE INSIDE HERE
    const percent = data.todayRate;

    const circle = document.getElementById("progressCircle");
    const text = document.getElementById("circleText");

    const radius = 70;
    const circumference = 2 * Math.PI * radius;

    circle.style.strokeDasharray = circumference;
    circle.style.strokeDashoffset =
        circumference - (percent / 100) * circumference;

    text.textContent = percent + "%";

    //create event
    const eventsGrid = document.getElementById("eventsGrid");
eventsGrid.innerHTML = "";

if (data.events.length === 0) {
    document.getElementById("noEvents").style.display = "block";
} else {
    data.events.forEach(e => {
        eventsGrid.innerHTML += `
            <div class="classroom-card">
                <div class="category-pill">${e.type}</div>

                <h2 class="subject-name">${e.title}</h2>

                <p class="strength">
                    ${new Date(e.date).toDateString()}
                </p>
            </div>
        `;
    });
}

});
