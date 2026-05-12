document.addEventListener("DOMContentLoaded", async () => {
    try {
        const res = await fetch("/api/student/dashboard");
        const data = await res.json();

        /* ================== TOP WELCOME BOX ================== */
        document.getElementById("studentName").textContent = data.name || "Student";
        document.getElementById("semester").textContent = data.semester || "";
        document.getElementById("department").textContent = data.department || "";

        /* ================== ATTENDANCE ================== */
        document.getElementById("presentCount").textContent = data.present;
        document.getElementById("absentCount").textContent = data.absent;
        document.getElementById("totalClasses").textContent = data.total;

/* SHOW PERCENTAGE TEXT */
document.getElementById("attendancePercent").textContent =
    data.percentage + "%";

/* CIRCLE PROGRESS */
const circle = document.querySelector(".circle");

/* set percentage in CSS variable */
circle.style.setProperty("--percent", `${data.percentage * 3.6}deg`);

        document.getElementById("absentPercent").textContent =
            (100 - data.percentage).toFixed(0);

        if (data.percentage < 75) {
            document.getElementById("warningBox").style.display = "block";
            document.getElementById("classesNeeded").textContent =
                data.classesNeeded;
        }

       /* ================== MARKS ================== */

const marksList = document.getElementById("marksList");
marksList.innerHTML = "";

if (data.marks && data.marks.length > 0) {

    const grouped = {};

    // Group subjects
    data.marks.forEach(m => {
        if (!grouped[m.subject]) {
            grouped[m.subject] = [];
        }
        grouped[m.subject].push(m.score);
    });

    let total = 0;
    let highest = -Infinity;
    let lowest = Infinity;
    let subjectCount = 0;

    for (let subject in grouped) {

        const scores = grouped[subject];
        const avg = scores.reduce((a,b)=>a+b,0) / scores.length;

        total += avg;
        subjectCount++;

        if (avg > highest) highest = avg;
        if (avg < lowest) lowest = avg;

        marksList.innerHTML += `
            <div class="subject">
                <p>${subject}</p>
                <div class="bar">
                    <span style="width:${avg}%"></span>
                </div>
                <div class="score">${avg.toFixed(1)}%</div>
            </div>
        `;
    }

    const overallAvg = (total / subjectCount).toFixed(1);

    document.getElementById("avgMarks").textContent = overallAvg;
    document.getElementById("highestMarks").textContent = highest.toFixed(1) + "%";
    document.getElementById("lowestMarks").textContent = lowest.toFixed(1) + "%";
    document.getElementById("averageMarks").textContent = overallAvg + "%";

} else {
    marksList.innerHTML = "<p>No marks uploaded yet</p>";
}



        /* ================== CLASSROOMS ================== */
        const classroomsGrid = document.getElementById("classroomsGrid");
        classroomsGrid.innerHTML = "";

data.classrooms.forEach(c => {
    classroomsGrid.innerHTML += `
        <div class="subject-card">
            <h3>${c.subject}</h3>
            <p>Strength: ${c.students.length}</p>
        </div>
    `;
});

        /* ================== NOTIFICATIONS ================== */
        const notificationsList = document.getElementById("notificationsList");
        notificationsList.innerHTML = "";

        if (data.notifications.length === 0) {
            notificationsList.innerHTML = "<p>No notifications</p>";
        } else {
            data.notifications.forEach(n => {
                const time = new Date(n.createdAt).toLocaleString();
                notificationsList.innerHTML += `
                    <div class="alert-card">
                        <div class="alert-info">
                            <h4>${n.title}</h4>
                            <p>${n.message}</p>
                        </div>
                        <small class="time">${time}</small>
                    </div>
                `;
            });
        }

        /* ================== EVENTS ================== */
        const eventsList = document.getElementById("eventsList");
        eventsList.innerHTML = "";

        if (data.events.length === 0) {
            eventsList.innerHTML = "<p>No upcoming events</p>";
        } else {
            data.events.forEach(event => {
                const date = new Date(event.date);
                const day = date.getDate();
                const month = date
                    .toLocaleString("en-US", { month: "short" })
                    .toUpperCase();

                const projectClass =
                    event.type.toLowerCase() === "project" ? "purple" : "";

                eventsList.innerHTML += `
                    <div class="event-card">
                        <div class="event-date ${projectClass}">
                            <h3>${day}</h3>
                            <p>${month}</p>
                        </div>

                        <div class="event-details">
                            <h3>${event.title}</h3>
                            ${event.startTime ? `<p>🕒 ${event.startTime} – ${event.endTime}</p>` : ""}
                            ${event.location ? `<p>📍 ${event.location}</p>` : ""}
                        </div>

                        <span class="event-tag ${event.type.toLowerCase()}">
                            ${event.type}
                        </span>
                    </div>
                `;
            });
        }

    } catch (err) {
        console.error("Dashboard load failed:", err);
    }
});

// fetch("/api/student/dashboard")
// .then(res => res.json())
// .then(data => {

//     const container = document.getElementById("studentMarks");

//     data.marks.forEach(m => {
//         const p = document.createElement("p");
//         p.textContent = `${m.subject}: ${m.score}`;
//         container.appendChild(p);
//     });

// });