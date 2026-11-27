const taskInput = document.getElementById("task-input");
const addBtn = document.getElementById("add-btn");
const searchInput = document.getElementById("search-list");
const taskList = document.getElementById("task-list");
const checkAll = document.getElementById("check-all-button");
const deleteSelectedBtn = document.getElementById("delete-selected-button");
const modalOverlay = document.getElementById("modal-overlay");
const modalTitle = document.getElementById("modal-title");
const modalCancel = document.getElementById("modal-cancel");
const modalConfirm = document.getElementById("modal-confirm");
const toast = document.getElementById("toast");

const STORAGE_KEY = "todo-tasks";

// Notification
let toastTimer;
function showToast(message) {
    toast.textContent = message;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("show"), 2500);
}

// Modal
function openModal() {
    modalOverlay.classList.add("show");
    modalCancel.focus();
}

function closeModal() {
    modalOverlay.classList.remove("show");
    deleteSelectedBtn.focus();
}

// Local storage
function saveTasks() {
    const tasks = [...taskList.querySelectorAll("li")].map((li) => ({
        text: li.querySelector("span").textContent,
        completed: li.querySelector("input[type='checkbox']").checked,
    }));

    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    } catch (err) {
        console.error("Unable to save tasks:", err);
    }
}

function loadTasks() {
    try {
        const saved = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
        saved.forEach((task) => createTask(task.text, task.completed));
    } catch (err) {
        console.error("Unable to load tasks:", err);
    }
    updateCheckAll();
}

// To get all checked task items
function getCheckedItems() {
    return [...taskList.querySelectorAll("li")].filter(
        (li) => li.querySelector("input[type='checkbox']").checked
    );
}

// To create a task item
function createTask(text, completed = false) {
    const li = document.createElement("li");
    li.classList.toggle("completed", completed);

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = completed;
    checkbox.addEventListener("change", () => {
        li.classList.toggle("completed", checkbox.checked);
        updateCheckAll();
        saveTasks();
    });

    const span = document.createElement("span");
    span.textContent = text;

    const deleteBtn = document.createElement("button");
    deleteBtn.type = "button";
    deleteBtn.textContent = "Delete";
    deleteBtn.addEventListener("click", () => deleteTask(li));

    li.append(checkbox, span, deleteBtn);
    taskList.appendChild(li);
}

// To add new task
function addTask() {
    const text = taskInput.value.trim();
    if (text === "") return;

    createTask(text);

    taskInput.value = "";
    taskInput.focus();
    updateCheckAll();
    saveTasks();
}

// To delete a single task
function deleteTask(item) {
    item.remove();
    updateCheckAll();
    saveTasks();
}

// To search tasks
function searchTasks() {
    const keyword = searchInput.value.toLowerCase();
    const items = taskList.querySelectorAll("li");

    items.forEach((item) => {
        const text = item.querySelector("span").textContent.toLowerCase();
        item.style.display = text.includes(keyword) ? "flex" : "none";
    });
}

// To check or uncheck all tasks
function toggleAll() {
    const items = taskList.querySelectorAll("li");

    items.forEach((item) => {
        const checkbox = item.querySelector("input[type='checkbox']");
        checkbox.checked = checkAll.checked;
        item.classList.toggle("completed", checkAll.checked);
    });

    saveTasks();
}

// To sync the "check all" checkbox with the individual checkboxes
function updateCheckAll() {
    const checkboxes = taskList.querySelectorAll("input[type='checkbox']");
    const checkedCount = getCheckedItems().length;

    checkAll.checked = checkboxes.length > 0 && checkedCount === checkboxes.length;
}

// To delete selected (checked) tasks
function deleteSelected() {
    if (taskList.children.length === 0) {
        showToast("There are no tasks to delete.");
        return;
    }

    const count = getCheckedItems().length;

    if (count === 0) {
        showToast("Please check at least one task to delete.");
        return;
    }

    modalTitle.textContent = `Delete ${count} selected ${count === 1 ? "task" : "tasks"}?`;
    openModal();
}

function confirmDeleteSelected() {
    const items = getCheckedItems();
    const count = items.length;

    items.forEach((item) => item.remove());

    updateCheckAll();
    saveTasks();
    closeModal();
    showToast(`${count} ${count === 1 ? "task" : "tasks"} deleted.`);
}

// Events
addBtn.addEventListener("click", addTask);
taskInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") addTask();
});
searchInput.addEventListener("input", searchTasks);
checkAll.addEventListener("change", toggleAll);
deleteSelectedBtn.addEventListener("click", deleteSelected);

modalConfirm.addEventListener("click", confirmDeleteSelected);
modalCancel.addEventListener("click", closeModal);
modalOverlay.addEventListener("click", (e) => {
    if (e.target === modalOverlay) closeModal();
});
document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && modalOverlay.classList.contains("show")) closeModal();
});

// Load saved tasks on page load
loadTasks();
