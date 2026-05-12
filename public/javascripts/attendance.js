document.addEventListener("DOMContentLoaded", async () => {

    const res = await fetch("/api/teacher/attendance-data");
    const data = await res.json();

    const classroomSelect = document.getElementById("classroomSelect");
    const studentsTable = document.getElementById("studentsTable");
    const dateInput = document.getElementById("dateInput");

    dateInput.value = data.todayDate;

    // Load classrooms
    data.classrooms.forEach(c => {
        const option = document.createElement("option");
        option.value = c._id;
        option.textContent = c.subject;
        classroomSelect.appendChild(option);
    });

    // Load students of first classroom
    if (data.classrooms.length > 0) {
        loadStudents(data.classrooms[0].students);
    }

    classroomSelect.addEventListener("change", () => {
        const selected = data.classrooms.find(
            c => c._id === classroomSelect.value
        );
        loadStudents(selected.students);
    });

    function loadStudents(students) {
        studentsTable.innerHTML = "";

        students.forEach((s, i) => {
            studentsTable.innerHTML += `
                <tr>
                    <td>${i + 1}</td>
                    <td>${s.name}</td>
                    <td>
                        <input type="checkbox"
                               name="status"
                               value="${s._id}"
                               checked>
                    </td>
                </tr>
            `;
        });
    }
});
// Make function global
window.markAll = function(status) {
    const checkboxes = document.querySelectorAll(
        "#studentsTable input[type='checkbox']"
    );

    checkboxes.forEach(cb => {
        cb.checked = status;
    });
};