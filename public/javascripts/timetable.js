const days = ["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"];

// ✅ FIXED FULL DAY STRUCTURE
const timeSlots = [
    "7:00 - 8:00",
    "8:00 - 9:00",
    "9:00 - 10:00",
    "10:00 - 11:00",
    "11:00 - 12:00",
    "12:00 - 1:00",
    "1:00 - 2:00",
    "2:00 - 3:00",
    "3:00 - 4:00"
];

async function loadTimetable() {

    const res = await fetch("/api/student/timetable");
    const records = await res.json();

    const headerRow = document.getElementById("headerRow");
    const grid = document.getElementById("grid");

    // Header Days
    days.forEach(day => {
        headerRow.innerHTML += `<div class="day-label">${day}</div>`;
    });

    // Prepare empty structure
    const timetableData = {};
    days.forEach(day => {
        timetableData[day] = {};
    });

    // Fill DB data
    records.forEach(r => {
        timetableData[r.day][r.timeSlot] = r;
    });

    // TIME COLUMN
    const timeCol = document.createElement("div");
    timeCol.className = "time-col";

    timeSlots.forEach(time => {
        timeCol.innerHTML += `<div>${time}</div>`;
    });

    grid.appendChild(timeCol);

    // DAYS COLUMN
    days.forEach(day => {

        const dayCol = document.createElement("div");
        dayCol.className = "day-col";

        timeSlots.forEach(time => {

            const slot = timetableData[day][time];

            if (slot) {
                dayCol.innerHTML += `
                    <div class="card">
                        <h4>${slot.subject}</h4>
                        <span>Room No.: ${slot.room}</span>
                    </div>
                `;
            } else {
                dayCol.innerHTML += `<div class="empty"></div>`;
            }

        });

        grid.appendChild(dayCol);
    });

}

loadTimetable();
