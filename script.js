// 1. INITIAL STUDENT DATA
const initialStudents = [
    { id: "ST001", name: "Ahmed Benali", email: "ahmed@gmail.com", specialty: "Data Management", average: 15.5, status: "Active" },
    { id: "ST002", name: "Sara Haddad", email: "sara@gmail.com", specialty: "Business Intelligence", average: 17.2, status: "Active" },
    { id: "ST003", name: "Yacine Karim", email: "yacine@gmail.com", specialty: "Computer Science", average: 12.8, status: "Active" },
    { id: "ST004", name: "Lina Mansouri", email: "lina@gmail.com", specialty: "Data Management", average: 14.7, status: "Active" },
    { id: "ST005", name: "Omar Saidi", email: "omar@gmail.com", specialty: "Business Intelligence", average: 16.3, status: "Active" }
];

// 2. LOCAL STORAGE
function loadStudents() {
    try {
        const saved = localStorage.getItem("uniManagerStudents");
        if (saved !== null) {
            const parsed = JSON.parse(saved);
            if (!Array.isArray(parsed)) throw new Error("Invalid student data.");
            return parsed.map(s => ({ ...s, average: Number(s.average) }));
        }
    } catch (error) {
        console.error("Could not load student data:", error);
    }
    return initialStudents.map(s => ({ ...s }));
}

let students = loadStudents();

function saveStudents() {
    try {
        localStorage.setItem("uniManagerStudents", JSON.stringify(students));
    } catch (error) {
        console.error("Could not save student data:", error);
        alert("Changes could not be saved in this browser.");
    }
}

// 3. ELEMENTS AND DEMO ACCOUNTS
const loginPage = document.getElementById("loginPage");
const adminPage = document.getElementById("adminPage");
const studentPage = document.getElementById("studentPage");
const loginForm = document.getElementById("loginForm");
const loginError = document.getElementById("loginError");

const adminAccount = { email: "admin@unimanager.com", password: "admin123" };
const studentAccount = { email: "ahmed@gmail.com", password: "student123", studentId: "ST001" };

// 4. LOGIN
loginForm.addEventListener("submit", event => {
    event.preventDefault();

    const email = document.getElementById("email").value.trim().toLowerCase();
    const password = document.getElementById("password").value;
    const role = document.getElementById("role").value;
    loginError.textContent = "";

    if (role === "admin" && email === adminAccount.email && password === adminAccount.password) {
        loginPage.style.display = "none";
        studentPage.style.display = "none";
        adminPage.style.display = "block";
        refreshDashboard();
        return;
    }

    if (role === "student" && email === studentAccount.email && password === studentAccount.password) {
       let student = students.find(s => s.email.toLowerCase() === studentAccount.email);
if (!student) {
    // Recreate the demo student if it was deleted or changed
    const highest = Math.max(0, ...students.map(s => Number(s.id.replace("ST", "")) || 0));
    student = {
        id: "ST" + String(highest + 1).padStart(3, "0"),
        name: "Ahmed Benali",
        email: studentAccount.email,
        specialty: "Data Management",
        average: 15.5,
        status: "Active"
    };
    students.push(student);
    saveStudents();
}
        loginPage.style.display = "none";
        adminPage.style.display = "none";
        studentPage.style.display = "block";
        displayStudentInformation(student);
        return;
    }

    loginError.textContent = "Invalid email, password or role. Please try again.";
});

// 5. LOGOUT
function logout() {
    adminPage.style.display = "none";
    studentPage.style.display = "none";
    loginPage.style.display = "flex";
    loginForm.reset();
    loginError.textContent = "";
    searchInput.value = "";
}

document.getElementById("adminLogout").addEventListener("click", logout);
document.getElementById("logoutButton").addEventListener("click", logout);

// 6. STUDENT PAGE
function displayStudentInformation(student) {
    document.getElementById("studentWelcome").textContent = student.name;

    const fields = [
        ["Student ID", student.id],
        ["Full Name", student.name],
        ["Email Address", student.email],
        ["Specialty", student.specialty],
        ["Academic Status", student.status]
    ];

    document.getElementById("studentInformation").innerHTML = fields.map(([label, value]) => `
        <div class="info-item">
            <small>${label}</small>
            <strong>${escapeHTML(value)}</strong>
        </div>`).join("");

    // FIXED: unique ID, separate from the admin form input
    document.getElementById("studentAverageDisplay").textContent = Number(student.average).toFixed(2);
}

function escapeHTML(value) {
    const entities = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
    return String(value).replace(/[&<>"']/g, c => entities[c]);
}

// 7. ADMIN ELEMENTS
const tableBody = document.getElementById("studentTableBody");
const searchInput = document.getElementById("searchInput");
const modal = document.getElementById("studentModal");
const studentForm = document.getElementById("studentForm");
const modalTitle = document.getElementById("modalTitle");
let editingStudentId = null;

// 8. STUDENT TABLE
function displayStudents(list) {
    tableBody.innerHTML = "";

    if (list.length === 0) {
        tableBody.innerHTML = '<tr><td colspan="7" style="text-align:center">No students found.</td></tr>';
        return;
    }

    list.forEach(student => {
        const inactive = student.status === "Inactive" ? 'style="background:#fee2e2;color:#dc2626"' : "";
        const row = document.createElement("tr");
        row.innerHTML = `
            <td>${escapeHTML(student.id)}</td>
            <td><strong>${escapeHTML(student.name)}</strong></td>
            <td>${escapeHTML(student.email)}</td>
            <td>${escapeHTML(student.specialty)}</td>
            <td>${Number(student.average).toFixed(2)}/20</td>
            <td><span class="status" ${inactive}>${escapeHTML(student.status)}</span></td>
            <td><div class="action-buttons">
                <button class="edit-button" data-action="edit" data-id="${escapeHTML(student.id)}">Edit</button>
                <button class="delete-button" data-action="delete" data-id="${escapeHTML(student.id)}">Delete</button>
            </div></td>`;
        tableBody.appendChild(row);
    });
}

// 9. STATISTICS
function updateStatistics() {
    const total = students.length;
    const active = students.filter(s => s.status === "Active").length;
    const average = total ? students.reduce((sum, s) => sum + Number(s.average), 0) / total : 0;

    document.getElementById("totalStudents").textContent = total;
    document.getElementById("activeStudents").textContent = active;
    document.getElementById("averageGrade").textContent = average.toFixed(2) + "/20";
}

// 10. REFRESH, SEARCH, FILTERS, SORT, PAGES
const $ = id => document.getElementById(id);
const PAGE_SIZE = 8;
let page = 1, sortKey = "id", sortDir = 1;

function getFiltered() {
    const search = searchInput.value.toLowerCase().trim();
    return students.filter(s =>
        [s.name, s.email, s.id].some(v => v.toLowerCase().includes(search)) &&
        (!$("filterSpecialty").value || s.specialty === $("filterSpecialty").value) &&
        (!$("filterStatus").value || s.status === $("filterStatus").value)
    ).sort((a, b) => sortDir * (sortKey === "average"
        ? a.average - b.average
        : String(a[sortKey]).localeCompare(String(b[sortKey]))));
}

function refreshDashboard() {
    const list = getFiltered();
    const pages = Math.max(1, Math.ceil(list.length / PAGE_SIZE));
    page = Math.min(page, pages);
    displayStudents(list.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE));
    $("pageInfo").textContent = `Page ${page} of ${pages}`;
    $("prevPage").disabled = page === 1;
    $("nextPage").disabled = page === pages;
    updateStatistics();
    drawAnalytics();
    drawRecords();
}

[searchInput, $("filterSpecialty"), $("filterStatus")].forEach(el =>
    el.addEventListener("input", () => { page = 1; refreshDashboard(); }));
$("prevPage").addEventListener("click", () => { page--; refreshDashboard(); });
$("nextPage").addEventListener("click", () => { page++; refreshDashboard(); });
document.querySelectorAll("th[data-sort]").forEach(th => th.addEventListener("click", () => {
    sortDir = sortKey === th.dataset.sort ? -sortDir : 1;
    sortKey = th.dataset.sort;
    refreshDashboard();
}));

// 11. MODAL
function openModal() {
    modal.style.display = "flex";
}

function closeModal() {
    modal.style.display = "none";
    studentForm.reset();
    editingStudentId = null;
}

document.getElementById("addStudentBtn").addEventListener("click", () => {
    editingStudentId = null;
    studentForm.reset();
    modalTitle.textContent = "Add New Student";
    openModal();
});

document.getElementById("closeModal").addEventListener("click", closeModal);
document.getElementById("cancelModal").addEventListener("click", closeModal);
modal.addEventListener("click", event => {
    if (event.target === modal) closeModal();
});

// 12. ADD OR UPDATE
studentForm.addEventListener("submit", event => {
    event.preventDefault();

    const value = id => document.getElementById(id).value.trim();
    const data = {
        name: value("studentName"),
        email: value("studentEmail"),
        specialty: value("studentSpecialty"),
        average: Number(value("studentAverage")),
        status: value("studentStatus")
    };

    // FIXED: reject names made only of spaces
    if (data.name === "") {
        alert("Please enter the student's full name.");
        return;
    }

    if (!Number.isFinite(data.average) || data.average < 0 || data.average > 20) {
        alert("The academic average must be between 0 and 20.");
        return;
    }

    const duplicate = students.some(s =>
        s.email.toLowerCase() === data.email.toLowerCase() && s.id !== editingStudentId
    );
    if (duplicate) {
        alert("This email address is already registered.");
        return;
    }

    let message;
    if (editingStudentId === null) {
        const highest = Math.max(0, ...students.map(s => Number(s.id.replace("ST", "")) || 0));
        students.push({ id: "ST" + String(highest + 1).padStart(3, "0"), ...data });
        message = "Student added successfully!";
    } else {
        const student = students.find(s => s.id === editingStudentId);
        if (!student) {
            alert("Student not found.");
            return;
        }
        Object.assign(student, data);
        message = "Student updated successfully!";
    }

    saveStudents();
    refreshDashboard();
    closeModal();
    alert(message);
});

// 13. EDIT AND DELETE
tableBody.addEventListener("click", event => {
    const button = event.target.closest("button[data-action]");
    if (!button) return;

    const student = students.find(s => s.id === button.dataset.id);
    if (!student) return;

    if (button.dataset.action === "edit") {
        editingStudentId = student.id;
        modalTitle.textContent = "Edit Student";
        document.getElementById("studentName").value = student.name;
        document.getElementById("studentEmail").value = student.email;
        document.getElementById("studentSpecialty").value = student.specialty;
        document.getElementById("studentAverage").value = student.average;
        document.getElementById("studentStatus").value = student.status;
        openModal();
    } else if (confirm("Are you sure you want to delete " + student.name + "?")) {
        students = students.filter(s => s.id !== student.id);
        saveStudents();
        refreshDashboard();
        alert("Student deleted successfully!");
    }
});

// ANALYTICS
function bars(id, rows, max) {
    $(id).innerHTML = rows.map(([label, value, text]) => `
        <div class="bar-row"><span>${label}</span>
        <div class="bar"><i style="width:${max ? value / max * 100 : 0}%"></i></div>
        <b>${text}</b></div>`).join("");
}

function drawAnalytics() {
    const n = students.length;
    const passed = students.filter(s => s.average >= 10).length;
    const top = [...students].sort((a, b) => b.average - a.average)[0];
    $("passRate").textContent = (n ? Math.round(passed / n * 100) : 0) + "%";
    $("topStudent").textContent = top ? top.name : "-";
    $("atRisk").textContent = n - passed;

    bars("specialtyChart", ["Data Management", "Business Intelligence", "Computer Science"].map(name => {
        const group = students.filter(s => s.specialty === name);
        const avg = group.length ? group.reduce((t, s) => t + s.average, 0) / group.length : 0;
        return [name, avg, avg.toFixed(2)];
    }), 20);

    const ranges = [["Below 10", 0, 10], ["10-12", 10, 12], ["12-14", 12, 14], ["14-16", 14, 16], ["16+", 16, 21]];
    bars("gradeChart", ranges.map(([label, low, high]) => {
        const count = students.filter(s => s.average >= low && s.average < high).length;
        return [label, count, count];
    }), n);
}

// MENU
document.querySelectorAll(".nav-link").forEach(link => link.addEventListener("click", event => {
    event.preventDefault();
    document.querySelectorAll(".nav-link").forEach(l => l.classList.toggle("active", l === link));
    document.querySelectorAll("[data-page]").forEach(el => el.hidden = el.dataset.page !== link.dataset.view);
}));

// ACADEMIC RECORDS
const currentStudent = () => students.find(s => s.id === $("recordStudent").value);

function drawRecords() {
    const selected = $("recordStudent").value;
    $("recordStudent").innerHTML = students.map(s =>
        `<option value="${escapeHTML(s.id)}">${escapeHTML(s.id + " - " + s.name)}</option>`).join("");
    if (students.some(s => s.id === selected)) $("recordStudent").value = selected;

    const student = currentStudent();
    const grades = student?.grades || [];
    $("weighted").textContent = student ? `Average: ${student.average.toFixed(2)}/20` : "";
    $("gradeBody").innerHTML = grades.map((g, i) => `
        <tr><td>${escapeHTML(g.semester)}</td><td>${escapeHTML(g.module)}</td><td>${g.coefficient}</td><td>${g.grade}</td>
        <td><button type="button" class="delete-button" data-index="${i}">Delete</button></td></tr>`).join("")
        || '<tr><td colspan="5">No modules yet. The average was entered manually.</td></tr>';
}

function updateGrades(student) {
    const total = student.grades.reduce((t, g) => t + g.coefficient, 0);
    // With no modules left, the last average is kept
    if (total) student.average = Math.round(student.grades.reduce((t, g) => t + g.grade * g.coefficient, 0) / total * 100) / 100;
    saveStudents();
    refreshDashboard();
}

$("recordStudent").addEventListener("change", drawRecords);
$("gradeForm").addEventListener("submit", event => {
    event.preventDefault();
    const student = currentStudent();
    const module = $("moduleName").value.trim();
    if (!student || !module) return;
    (student.grades ||= []).push({
        semester: $("semester").value,
        module,
        coefficient: Number($("coefficient").value),
        grade: Number($("moduleGrade").value)
    });
    event.target.reset();
    updateGrades(student);
});
$("gradeBody").addEventListener("click", event => {
    const index = event.target.dataset.index;
    if (index === undefined) return;
    const student = currentStudent();
    student.grades.splice(Number(index), 1);
    updateGrades(student);
});

// The average is read-only when it comes from modules
tableBody.addEventListener("click", event => {
    if (event.target.dataset.action !== "edit") return;
    $("studentAverage").readOnly = !!students.find(s => s.id === editingStudentId)?.grades?.length;
});
$("addStudentBtn").addEventListener("click", () => $("studentAverage").readOnly = false);

// CSV EXPORT AND IMPORT
const COLUMNS = ["id", "name", "email", "specialty", "average", "status"];

$("exportCsv").addEventListener("click", () => {
    const cell = v => `"${String(v).replace(/^[=+\-@]/, "'$&").replace(/"/g, '""')}"`;
    const lines = [COLUMNS.join(";"), ...getFiltered().map(s => COLUMNS.map(c => cell(s[c])).join(";"))];
    const link = document.createElement("a");
    link.href = URL.createObjectURL(new Blob(["\ufeff" + lines.join("\r\n")], { type: "text/csv" }));
    link.download = "students.csv";
    link.click();
    URL.revokeObjectURL(link.href);
});

$("importCsv").addEventListener("click", () => $("csvFile").click());
$("csvFile").addEventListener("change", async event => {
    const file = event.target.files[0];
    if (!file) return;
    const lines = (await file.text()).replace(/^\ufeff/, "").split(/\r?\n/).filter(l => l.trim());
    const sep = lines[0]?.includes(";") ? ";" : ",";
    const split = line => line.split(new RegExp(`${sep}(?=(?:[^"]*"[^"]*")*[^"]*$)`))
        .map(v => v.trim().replace(/^"|"$/g, "").replace(/""/g, '"'));
    const header = split(lines[0] || "").map(h => h.toLowerCase());
    let added = 0, skipped = 0;

    lines.slice(1).forEach(line => {
        const values = split(line);
        const get = key => values[header.indexOf(key)] || "";
        const name = get("name"), email = get("email");
        const average = Number(get("average").replace(",", "."));
        const valid = name && email.includes("@") && get("average") !== "" && average >= 0 && average <= 20 &&
            !students.some(s => s.email.toLowerCase() === email.toLowerCase());
        if (!valid) { skipped++; return; }
        const highest = Math.max(0, ...students.map(s => Number(s.id.replace("ST", "")) || 0));
        students.push({
            id: "ST" + String(highest + 1).padStart(3, "0"), name, email,
            specialty: get("specialty"), average,
            status: get("status") === "Inactive" ? "Inactive" : "Active"
        });
        added++;
    });

    saveStudents();
    refreshDashboard();
    event.target.value = "";
    alert(`${added} students imported, ${skipped} rows skipped.`);
});

// 14. INITIALIZE
refreshDashboard();