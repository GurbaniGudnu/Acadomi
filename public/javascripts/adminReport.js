document.addEventListener("DOMContentLoaded", () => {

    fetch("/api/admin/report")
        .then(res => res.json())
        .then(data => {

            // 🔹 COUNTS
            document.getElementById("totalStudents").innerText = data.totalStudents;
            document.getElementById("totalTeachers").innerText = data.totalTeachers;
            document.getElementById("totalClassrooms").innerText = data.totalClassrooms;
            document.getElementById("presentCount").innerText = data.presentCount;
            document.getElementById("absentCount").innerText = data.absentCount;

           // 🔹 USERS DISTRIBUTION
new Chart(document.getElementById("usersChart"), {
    type: "bar",
    data: {
        labels: ["Students", "Teachers", "Classrooms"],
        datasets: [{
            data: [
                data.totalStudents,
                data.totalTeachers,
                data.totalClassrooms
            ],
            backgroundColor: [
                "#4fb6e2",
                "#2d7fa6",
                "#153e53"
            ],
            borderRadius: 8,
            barThickness: 28
        }]
    },
    options: {
        indexAxis: 'y', // 👈 makes it horizontal
        plugins: {
            legend: { display: false }
        },
        scales: {
            x: {
                grid: {
                    color: "rgba(0,160,220,0.08)"
                },
                ticks: {
                    color: "#9bb7c9"
                }
            },
            y: {
                grid: { display: false },
                ticks: {
                    color: "#eaf6ff",
                    font: { size: 14 }
                }
            }
        }
    }
});




// 🔹 ATTENDANCE REPORT
new Chart(document.getElementById("attendanceChart"), {
    type: "bar",
    data: {
        labels: ["Present", "Absent"],
        datasets: [{
            data: [
                data.presentCount,
                data.absentCount
            ],
            backgroundColor: [
                "#4fb6e2",
                "#0f2c3d"
            ],
            borderRadius: 10,
            barThickness: 50
        }]
    },
    options: {
        plugins: {
            legend: { display: false }
        },
        scales: {
            x: {
                grid: { display: false },
                ticks: {
                    color: "#eaf6ff",
                    font: { size: 14 }
                }
            },
            y: {
                grid: {
                    color: "rgba(0,160,220,0.08)"
                },
                ticks: {
                    color: "#9bb7c9"
                }
            }
        }
    }
});




        })
        .catch(err => console.error("Admin report error:", err));
});
