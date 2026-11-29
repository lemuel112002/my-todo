const taskInput = document.getElementById("task-input");
const addBtn = document.getElementById("add-btn");
const searchInput = document.getElementById("search-list");
const taskList = document.getElementById("task-list");
const emptyState = document.getElementById("empty-state");
const checkAll = document.getElementById("check-all-button");
const deleteSelectedBtn = document.getElementById("delete-selected-button");
const modalEl = document.getElementById("delete-modal");
const modalTitle = document.getElementById("modal-title");
const modalConfirm = document.getElementById("modal-confirm");
const toastEl = document.getElementById("toast");
const toastMessage = document.getElementById("toast-message");

const STORAGE_KEY = "todo-tasks";

// Bootstrap components
const deleteModal = new bootstrap.Modal(modalEl);
const toast = bootstrap.Toast.getOrCreateInstance(toastEl, { delay: 2500 });

// Notification
function showToast(message) {
    toastMessage.textContent = message;
    toast.show();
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
    refreshUI();
}

// To get all checked task items
function getCheckedItems() {
    return [...taskList.querySelectorAll("li")].filter(
        (li) => li.querySelector("input[type='checkbox']").checked
    );
}

// To style a task as done or not done
function setCompletedStyle(span, completed) {
    span.classList.toggle("text-decoration-line-through", completed);
    span.classList.toggle("text-body-secondary", completed);
}

// To create a task item
function createTask(text, completed = false) {
    const li = document.createElement("li");
    li.className = "list-group-item d-flex align-items-center gap-3";

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.className = "form-check-input m-0";
    checkbox.checked = completed;
    checkbox.setAttribute("aria-label", `Mark "${text}" as done`);

    const span = document.createElement("span");
    span.className = "flex-grow-1 text-break";
    span.textContent = text;
    setCompletedStyle(span, completed);

    checkbox.addEventListener("change", () => {
        setCompletedStyle(span, checkbox.checked);
        refreshUI();
        saveTasks();
    });

    const deleteBtn = document.createElement("button");
    deleteBtn.type = "button";
    deleteBtn.className = "btn btn-outline-danger btn-sm";
    deleteBtn.textContent = "Delete";
    deleteBtn.setAttribute("aria-label", `Delete "${text}"`);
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
    searchTasks();
    saveTasks();
}

// To delete a single task
function deleteTask(item) {
    item.remove();
    refreshUI();
    saveTasks();
}

// To search tasks
function searchTasks() {
    const keyword = searchInput.value.trim().toLowerCase();

    taskList.querySelectorAll("li").forEach((item) => {
        const text = item.querySelector("span").textContent.toLowerCase();
        item.classList.toggle("d-none", !text.includes(keyword));
    });

    refreshUI();
}

// To check or uncheck all tasks
function toggleAll() {
    taskList.querySelectorAll("li").forEach((item) => {
        const checkbox = item.querySelector("input[type='checkbox']");
        checkbox.checked = checkAll.checked;
        setCompletedStyle(item.querySelector("span"), checkAll.checked);
    });

    refreshUI();
    saveTasks();
}

// To sync the "check all" checkbox and the empty message
function refreshUI() {
    const items = [...taskList.querySelectorAll("li")];
    const checkedCount = getCheckedItems().length;
    const visibleCount = items.filter((li) => !li.classList.contains("d-none")).length;

    checkAll.checked = items.length > 0 && checkedCount === items.length;
    checkAll.indeterminate = checkedCount > 0 && checkedCount < items.length;

    if (items.length === 0) {
        emptyState.textContent = "No tasks yet. Add one above.";
        emptyState.hidden = false;
    } else if (visibleCount === 0) {
        emptyState.textContent = "No tasks match your search.";
        emptyState.hidden = false;
    } else {
        emptyState.hidden = true;
    }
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
    deleteModal.show();
}

function confirmDeleteSelected() {
    const items = getCheckedItems();
    const count = items.length;

    items.forEach((item) => item.remove());

    refreshUI();
    saveTasks();
    deleteModal.hide();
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

// Load saved tasks on page load
loadTasks();
