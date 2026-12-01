let currentPage = 0;
let totalPages = 0;
let editingId = null;
// 학생 목록 조회 GET
async function loadStudents(page) {
    const apiKey = document.getElementById("apiKey").value;
    const response = await fetch(
        "/api/students?page=" + page + "&size=5",
        {
            headers: {
                "X-API-Key": apiKey
            }
        }
    );
    const data = await response.json();
    const message = document.getElementById("message");
    const tbody = document.getElementById("studentBody");
    tbody.innerHTML = "";
    if (!response.ok) {
        message.textContent =
            data.error ?? "학생 목록 조회에 실패했습니다.";
        return;
    }
    if (data.content.length === 0 &&
        data.totalPages > 0 &&
        page >= data.totalPages) {
        await loadStudents(data.totalPages - 1);
        return;
    }
    currentPage = data.number;
    totalPages = data.totalPages;
    const students = data.content;
    students.forEach(student => {
        const row = tbody.insertRow();
        row.insertCell().textContent = student.id;
        row.insertCell().textContent = student.name;
        row.insertCell().textContent = student.major;
        row.insertCell().textContent = student.grade;
        const actionCell = row.insertCell();
        const editButton = document.createElement("button");
        editButton.className = "btn";
        editButton.textContent = "수정";
        editButton.onclick = function () {
            startEdit(student);
        };
        actionCell.appendChild(editButton);
        const deleteButton = document.createElement("button");
        deleteButton.className = "btn danger";
        deleteButton.textContent = "삭제";
        deleteButton.onclick = function () {
            deleteStudent(student.id, student.name);
        };
        actionCell.appendChild(deleteButton);
    });
    message.textContent =
        "학생 목록을 정상적으로 가져왔습니다.";
    updatePagination();
}
// 페이지 표시
function updatePagination() {
    const pageInfo = document.getElementById("pageInfo");
    const prevButton = document.getElementById("prevButton");
    const nextButton = document.getElementById("nextButton");
    if (totalPages === 0) {
        pageInfo.textContent = "0 / 0";
        prevButton.disabled = true;
        nextButton.disabled = true;
        return;
    }
    pageInfo.textContent =
        (currentPage + 1) + " / " + totalPages;
    prevButton.disabled =
        currentPage === 0;
    nextButton.disabled =
        currentPage >= totalPages - 1;
}
// 이전 페이지
function previousPage() {
    if (currentPage > 0) {
        loadStudents(currentPage - 1);
    }
}
// 다음 페이지
function nextPage() {
    if (currentPage < totalPages - 1) {
        loadStudents(currentPage + 1);
    }
}
// 등록 또는 수정
async function saveStudent() {
    const apiKey = document.getElementById("apiKey").value;
    const name = document.getElementById("name").value.trim();
    const major = document.getElementById("major").value.trim();
    const grade = Number(document.getElementById("grade").value);
    const message = document.getElementById("message");
    if (name === "" || major === "") {
        message.textContent =
            "이름과 학과를 입력하세요.";
        return;
    }
    if (grade !== 1 && grade !== 2) {
        message.textContent =
            "학년은 1 또는 2를 입력하세요.";
        return;
    }
    const student = {
        name: name,
        major: major,
        grade: grade
    };
    const isEdit = editingId !== null;
    const url =
        isEdit
            ? "/api/students/" + editingId
            : "/api/students";
    const method =
        isEdit
            ? "PUT"
            : "POST";
    const response = await fetch(
        url,
        {
            method: method,
            headers: {
                "Content-Type": "application/json",
                "X-API-Key": apiKey
            },
            body: JSON.stringify(student)
        }
    );
    const text = await response.text();
    let data = {};
    if (text !== "") {
        try {
            data = JSON.parse(text);
        } catch (e) {
            data = {};
        }
    }
    if (!response.ok) {
        message.textContent =
            data.error ?? text ??
            "저장 중 오류가 발생했습니다.";
        return;
    }
    const savedId = editingId;
    cancelEdit();
    await loadStudents(currentPage);
    if (isEdit) {
        message.textContent =
            "학생 수정 성공 - ID : " + savedId;
    } else {
        message.textContent =
            "학생 등록 성공";
    }
}
// 수정 시작
function startEdit(student) {
    editingId = student.id;
    document.getElementById("name").value =
        student.name;
    document.getElementById("major").value =
        student.major;
    document.getElementById("grade").value =
        student.grade;
    document.getElementById("formTitle").textContent =
        "학생 수정 - ID : " + student.id;
    document.getElementById("saveButton").textContent =
        "수정 저장";
    document.getElementById("cancelButton").style.display =
        "inline-block";
}
// 수정 취소
function cancelEdit() {
    editingId = null;
    document.getElementById("name").value = "";
    document.getElementById("major").value = "";
    document.getElementById("grade").value = "";
    document.getElementById("formTitle").textContent =
        "학생 등록";
    document.getElementById("saveButton").textContent =
        "학생 등록";
    document.getElementById("cancelButton").style.display =
        "none";
}
// 학생 삭제 DELETE
async function deleteStudent(id, name) {
    const apiKey = document.getElementById("apiKey").value;
    const result = confirm(
        name + " 학생을 삭제하시겠습니까?"
    );
    if (!result) {
        return;
    }
    const response = await fetch(
        "/api/students/" + id,
        {
            method: "DELETE",
            headers: {
                "X-API-Key": apiKey
            }
        }
    );
    const message = document.getElementById("message");
    if (!response.ok) {
        const text = await response.text();
        message.textContent =
            text || "학생 삭제에 실패했습니다.";
        return;
    }
    if (editingId === id) {
        cancelEdit();
    }
    await loadStudents(currentPage);
    message.textContent =
        "학생 삭제 성공 - ID : " + id;
}
