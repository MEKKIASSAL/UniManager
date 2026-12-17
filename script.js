
// ==========================================
// 1. INITIAL STUDENT DATA
// ==========================================

const initialStudents = [
    {
        id: "ST001",
        name: "Ahmed Benali",
        email: "ahmed@gmail.com",
        specialty: "Data Management",
        average: 15.5,
        status: "Active"
    },
    {
        id: "ST002",
        name: "Sara Haddad",
        email: "sara@gmail.com",
        specialty: "Business Intelligence",
        average: 17.2,
        status: "Active"
    },
    {
        id: "ST003",
        name: "Yacine Karim",
        email: "yacine@gmail.com",
        specialty: "Computer Science",
        average: 12.8,
        status: "Active"
    },
    {
        id: "ST004",
        name: "Lina Mansouri",
        email: "lina@gmail.com",
        specialty: "Data Management",
        average: 14.7,
        status: "Active"
    },
    {
        id: "ST005",
        name: "Omar Saidi",
        email: "omar@gmail.com",
        specialty: "Business Intelligence",
        average: 16.3,
        status: "Active"
    }
];


// ==========================================
// 2. LOAD AND SAVE STUDENTS
// ==========================================

function loadStudents() {

    const savedStudents = localStorage.getItem("uniManagerStudents");

    if (savedStudents !== null) {

        try {
            const parsedStudents = JSON.parse(savedStudents);

            if (Array.isArray(parsedStudents)) {
                return parsedStudents.map(student => ({
                    ...student,
                    average: Number(student.average)
                }));
            }

        } catch (error) {
            console.error("Error loading students:", error);
        }
    }

    return initialStudents.map(student => ({ ...student }));
}

let students = loadStudents();


function saveStudents() {

    try {
        localStorage.setItem(
            "uniManagerStudents",
            JSON.stringify(students)
        );

    } catch (error) {
        console.error("Error saving students:", error);
        alert("Could not save changes in this browser.");
    }
}


// ==========================================
// 3. SELECT HTML ELEMENTS
// ==========================================

const tableBody = document.getElementById("studentTableBody");
const searchInput = document.getElementById("searchInput");

const totalStudents = document.getElementById("totalStudents");
const activeStudents = document.getElementById("activeStudents");
const averageGrade = document.getElementById("averageGrade");

const modal = document.getElementById("studentModal");
const studentForm = document.getElementById("studentForm");

const addButton = document.getElementById("addStudentBtn");
const closeButton = document.getElementById("closeModal");
const cancelButton = document.getElementById("cancelModal");

const modalTitle = document.getElementById("modalTitle");

let editingStudentId = null;


// ==========================================
// 4. DISPLAY STUDENTS
// ==========================================

function displayStudents(studentList) {

    tableBody.innerHTML = "";

    if (studentList.length === 0) {

        tableBody.innerHTML = `
            <tr>
                <td colspan="7" style="text-align:center">
                    No students found.
                </td>
            </tr>
        `;

        return;
    }

    studentList.forEach(student => {

        const row = document.createElement("tr");

        row.innerHTML = `
            <td>${escapeHTML(student.id)}</td>

            <td>
                <strong>${escapeHTML(student.name)}</strong>
            </td>

            <td>${escapeHTML(student.email)}</td>

            <td>${escapeHTML(student.specialty)}</td>

            <td>${Number(student.average).toFixed(2)}/20</td>

            <td>
                <span class="status ${student.status === "Inactive" ? "inactive" : ""}">
                    ${escapeHTML(student.status)}
                </span>
            </td>

            <td>
                <div class="action-buttons">

                    <button
                        class="edit-button"
                        data-action="edit"
                        data-id="${escapeHTML(student.id)}">
                        Edit
                    </button>

                    <button
                        class="delete-button"
                        data-action="delete"
                        data-id="${escapeHTML(student.id)}">
                        Delete
                    </button>

                </div>
            </td>
        `;

        tableBody.appendChild(row);
    });
}


// ==========================================
// 5. UPDATE STATISTICS
// ==========================================

function updateStatistics() {

    const total = students.length;

    const active = students.filter(
        student => student.status === "Active"
    ).length;

    const average = total > 0
        ? students.reduce(
            (sum, student) => sum + Number(student.average), 0
        ) / total
        : 0;

    totalStudents.textContent = total;

    activeStudents.textContent = active;

    averageGrade.textContent = average.toFixed(2) + "/20";
}


// ==========================================
// 6. SEARCH STUDENTS
// ==========================================

function searchStudents() {

    const searchValue = searchInput.value
        .toLowerCase()
        .trim();

    const filteredStudents = students.filter(student => {

        return (
            student.name.toLowerCase().includes(searchValue) ||
            student.email.toLowerCase().includes(searchValue) ||
            student.id.toLowerCase().includes(searchValue)
        );

    });

    displayStudents(filteredStudents);
}

searchInput.addEventListener("input", searchStudents);


// ==========================================
// 7. REFRESH DASHBOARD
// ==========================================

function refreshDashboard() {

    searchStudents();

    updateStatistics();
}


// ==========================================
// 8. OPEN AND CLOSE STUDENT FORM
// ==========================================

function openModal() {

    modal.style.display = "flex";
}

function closeModal() {

    modal.style.display = "none";

    studentForm.reset();

    editingStudentId = null;
}


// Open form to add a student

addButton.addEventListener("click", function() {

    editingStudentId = null;

    studentForm.reset();

    modalTitle.textContent = "Add New Student";

    openModal();
});


// Close form

closeButton.addEventListener("click", closeModal);

cancelButton.addEventListener("click", closeModal);


// Close modal when clicking outside

modal.addEventListener("click", function(event) {

    if (event.target === modal) {
        closeModal();
    }
});


// ==========================================
// 9. ADD OR UPDATE STUDENT
// ==========================================

studentForm.addEventListener("submit", function(event) {

    event.preventDefault();

    // Get information from the form

    const name = document.getElementById("studentName").value.trim();

    const email = document.getElementById("studentEmail").value.trim();

    const specialty = document.getElementById("studentSpecialty").value;

    const average = Number(document.getElementById("studentAverage").value);

    const status = document.getElementById("studentStatus").value;


    // Validate the student's name

    if (name === "") {

        alert("Please enter the student's full name.");

        return;
    }


    // Validate the academic average

    if (!Number.isFinite(average) || average < 0 || average > 20) {

        alert("The average must be between 0 and 20.");

        return;
    }


    // Check if the email already exists

    const emailExists = students.some(student => {

        return (
            student.email.toLowerCase() === email.toLowerCase() &&
            student.id !== editingStudentId
        );

    });

    if (emailExists) {

        alert("This email address is already registered.");

        return;
    }


    // Prepare student information

    const studentData = {
        name,
        email,
        specialty,
        average,
        status
    };


    // ADD NEW STUDENT

    if (editingStudentId === null) {

        const highestId = Math.max(
            0,
            ...students.map(student =>
                Number(student.id.replace("ST", "")) || 0
            )
        );

        const newStudent = {
            id: "ST" + String(highestId + 1).padStart(3, "0"),
            ...studentData
        };

        students.push(newStudent);

        alert("Student added successfully!");

    }


    // UPDATE EXISTING STUDENT

    else {

        const student = students.find(
            student => student.id === editingStudentId
        );

        if (!student) {

            alert("Student not found.");

            return;
        }

        Object.assign(student, studentData);

        alert("Student updated successfully!");
    }


    // Save and refresh

    saveStudents();

    refreshDashboard();

    closeModal();

});


// ==========================================
// 10. EDIT AND DELETE STUDENTS
// ==========================================

tableBody.addEventListener("click", function(event) {

    const button = event.target.closest("button[data-action]");

    if (!button) return;

    const studentId = button.dataset.id;

    const action = button.dataset.action;

    const student = students.find(
        student => student.id === studentId
    );

    if (!student) return;


    // EDIT STUDENT

    if (action === "edit") {

        editingStudentId = student.id;

        modalTitle.textContent = "Edit Student";

        document.getElementById("studentName").value = student.name;

        document.getElementById("studentEmail").value = student.email;

        document.getElementById("studentSpecialty").value = student.specialty;

        document.getElementById("studentAverage").value = student.average;

        document.getElementById("studentStatus").value = student.status;

        openModal();
    }


    // DELETE STUDENT

    if (action === "delete") {

        const confirmation = confirm(
            "Are you sure you want to delete " + student.name + "?"
        );

        if (confirmation) {

            students = students.filter(
                student => student.id !== studentId
            );

            saveStudents();

            refreshDashboard();

            alert("Student deleted successfully!");
        }
    }

});


// ==========================================
// 11. SECURITY HELPER
// ==========================================

function escapeHTML(value) {

    const entities = {
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    };

    return String(value).replace(
        /[&<>"']/g,
        character => entities[character]
    );
}


// ==========================================
// 12. INITIALIZE APPLICATION
// ==========================================

refreshDashboard();
