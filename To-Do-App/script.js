
// =====================================
// SELECT HTML ELEMENTS
// =====================================

const taskForm = document.getElementById("task-form");
const taskTitle = document.getElementById("task-title");
const taskDescription = document.getElementById("task-description");
const taskPriority = document.getElementById("task-priority");
const taskDate = document.getElementById("task-date");

const taskList = document.getElementById("task-list");
const emptyState = document.getElementById("empty-state");

const searchInput = document.getElementById("search-input");

const submitButton = document.getElementById("submit-btn");
const cancelButton = document.getElementById("cancel-edit");


// =====================================
// APPLICATION DATA
// =====================================

// Load previously saved tasks from localStorage
let tasks = [];

try {
    const savedTasks = JSON.parse(
        localStorage.getItem("taskflow-tasks")
    );

    tasks = Array.isArray(savedTasks) ? savedTasks : [];

} catch (error) {
    tasks = [];
}

let currentFilter = "all";
let editingTaskId = null;


// =====================================
// SAVE TASKS
// =====================================

function saveTasks() {

    localStorage.setItem(
        "taskflow-tasks",
        JSON.stringify(tasks)
    );

}


// =====================================
// DISPLAY TODAY'S DATE
// =====================================

const todayDate = document.getElementById("today-date");

todayDate.textContent = new Date().toLocaleDateString(
    "en-IN",
    {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric"
    }
);


// =====================================
// FORMAT DATE
// =====================================

function formatDate(date) {

    if (!date) {
        return "No due date";
    }

    const parts = date.split("-");

    if (parts.length !== 3) {
        return "No due date";
    }

    return `${parts[2]}/${parts[1]}/${parts[0]}`;

}


// =====================================
// UPDATE STATISTICS
// =====================================

function updateStatistics() {

    const total = tasks.length;

    const completed = tasks.filter(
        task => task.completed
    ).length;

    const pending = total - completed;

    const rate = total === 0
        ? 0
        : Math.round((completed / total) * 100);

    document.getElementById("total-tasks").textContent = total;

    document.getElementById("pending-tasks").textContent = pending;

    document.getElementById("completed-tasks").textContent = completed;

    document.getElementById("completion-rate").textContent = `${rate}%`;

    document.getElementById("all-count").textContent = total;

    document.getElementById("pending-count").textContent = pending;

    document.getElementById("completed-count").textContent = completed;

}


// =====================================
// CREATE TASK CARD
// =====================================

function createTaskCard(task) {

    const card = document.createElement("article");

    card.className = "task-card";

    if (task.completed) {
        card.classList.add("completed");
    }

    // Checkbox
    const checkbox = document.createElement("input");

    checkbox.type = "checkbox";
    checkbox.className = "task-checkbox";
    checkbox.checked = task.completed;

    checkbox.setAttribute(
        "aria-label",
        `Complete ${task.title}`
    );

    checkbox.addEventListener("change", () => {
        toggleTask(task.id);
    });


    // Task content
    const content = document.createElement("div");

    content.className = "task-content";

    const title = document.createElement("h3");

    title.className = "task-title";
    title.textContent = task.title;

    const description = document.createElement("p");

    description.className = "task-description";

    description.textContent =
        task.description || "No description added.";

    const meta = document.createElement("div");

    meta.className = "task-meta";

    const priority = document.createElement("span");

    priority.className = `priority-badge priority-${task.priority}`;

    priority.textContent =
        `${task.priority.charAt(0).toUpperCase()}${task.priority.slice(1)} Priority`;

    const date = document.createElement("span");

    date.className = "date-badge";

    date.textContent = `Due: ${formatDate(task.date)}`;

    meta.appendChild(priority);
    meta.appendChild(date);

    content.appendChild(title);
    content.appendChild(description);
    content.appendChild(meta);


    // Action buttons
    const actions = document.createElement("div");

    actions.className = "task-actions";

    const editButton = document.createElement("button");

    editButton.type = "button";
    editButton.className = "task-action-btn";
    editButton.textContent = "✎";
    editButton.title = "Edit task";
    editButton.setAttribute("aria-label", "Edit task");

    editButton.addEventListener("click", () => {
        editTask(task.id);
    });


    const deleteButton = document.createElement("button");

    deleteButton.type = "button";
    deleteButton.className = "task-action-btn delete";
    deleteButton.textContent = "×";
    deleteButton.title = "Delete task";
    deleteButton.setAttribute("aria-label", "Delete task");

    deleteButton.addEventListener("click", () => {
        deleteTask(task.id);
    });


    actions.appendChild(editButton);
    actions.appendChild(deleteButton);

    card.appendChild(checkbox);
    card.appendChild(content);
    card.appendChild(actions);

    return card;

}


// =====================================
// DISPLAY TASKS
// =====================================

function renderTasks() {

    taskList.innerHTML = "";

    const searchTerm = searchInput.value
        .trim()
        .toLowerCase();

    let filteredTasks = tasks.filter(task => {

        if (currentFilter === "pending" && task.completed) {
            return false;
        }

        if (currentFilter === "completed" && !task.completed) {
            return false;
        }

        const matchesSearch =
            task.title.toLowerCase().includes(searchTerm) ||
            (task.description || "").toLowerCase().includes(searchTerm);

        return matchesSearch;

    });


    // Show newest tasks first
    filteredTasks.sort((a, b) => b.createdAt - a.createdAt);


    filteredTasks.forEach(task => {

        const card = createTaskCard(task);

        taskList.appendChild(card);

    });


    // Show or hide empty state
    if (filteredTasks.length === 0) {

        emptyState.style.display = "block";

    } else {

        emptyState.style.display = "none";

    }

    updateStatistics();

    updateFilterButtons();

}


// =====================================
// ADD OR UPDATE TASK
// =====================================

taskForm.addEventListener("submit", event => {

    event.preventDefault();

    const title = taskTitle.value.trim();

    const description = taskDescription.value.trim();

    const priority = taskPriority.value;

    const date = taskDate.value;


    if (!title) {

        alert("Please enter a task title.");

        taskTitle.focus();

        return;

    }


    if (editingTaskId !== null) {

        // Update existing task
        const task = tasks.find(
            item => item.id === editingTaskId
        );

        if (task) {

            task.title = title;
            task.description = description;
            task.priority = priority;
            task.date = date;

        }

        editingTaskId = null;

        submitButton.textContent = "+ Add Task";

        cancelButton.hidden = true;

    } else {

        // Create a new task
        const newTask = {

            id: Date.now() + Math.random(),

            title: title,

            description: description,

            priority: priority,

            date: date,

            completed: false,

            createdAt: Date.now()

        };

        tasks.push(newTask);

    }


    saveTasks();

    renderTasks();

    taskForm.reset();

    taskTitle.focus();

});


// =====================================
// COMPLETE OR UNCOMPLETE TASK
// =====================================

function toggleTask(id) {

    tasks = tasks.map(task => {

        if (task.id === id) {

            return {
                ...task,
                completed: !task.completed
            };

        }

        return task;

    });

    saveTasks();

    renderTasks();

}


// =====================================
// EDIT TASK
// =====================================

function editTask(id) {

    const task = tasks.find(
        item => item.id === id
    );

    if (!task) {
        return;
    }

    editingTaskId = id;

    taskTitle.value = task.title;

    taskDescription.value = task.description;

    taskPriority.value = task.priority;

    taskDate.value = task.date || "";

    submitButton.textContent = "Save Changes";

    cancelButton.hidden = false;

    taskForm.scrollIntoView({
        behavior: "smooth",
        block: "center"
    });

    taskTitle.focus();

}


// =====================================
// CANCEL EDITING
// =====================================

cancelButton.addEventListener("click", () => {

    editingTaskId = null;

    taskForm.reset();

    submitButton.textContent = "+ Add Task";

    cancelButton.hidden = true;

});


// =====================================
// DELETE TASK
// =====================================

function deleteTask(id) {

    const confirmDelete = confirm(
        "Are you sure you want to delete this task?"
    );

    if (!confirmDelete) {
        return;
    }

    tasks = tasks.filter(
        task => task.id !== id
    );

    if (editingTaskId === id) {

        editingTaskId = null;

        taskForm.reset();

        submitButton.textContent = "+ Add Task";

        cancelButton.hidden = true;

    }

    saveTasks();

    renderTasks();

}


// =====================================
// FILTER TASKS
// =====================================

function changeFilter(filter) {

    currentFilter = filter;

    renderTasks();

}


document.querySelectorAll(".filter-btn").forEach(button => {

    button.addEventListener("click", () => {

        changeFilter(button.dataset.filter);

    });

});


document.querySelectorAll(".sidebar-link").forEach(link => {

    link.addEventListener("click", () => {

        changeFilter(link.dataset.filter);

        document.querySelectorAll(".sidebar-link").forEach(item => {
            item.classList.remove("active");
        });

        link.classList.add("active");

    });

});


// =====================================
// UPDATE FILTER BUTTON APPEARANCE
// =====================================

function updateFilterButtons() {

    document.querySelectorAll(".filter-btn").forEach(button => {

        button.classList.toggle(
            "active",
            button.dataset.filter === currentFilter
        );

    });

    document.querySelectorAll(".sidebar-link").forEach(link => {

        link.classList.toggle(
            "active",
            link.dataset.filter === currentFilter
        );

    });

}


// =====================================
// SEARCH TASKS
// =====================================

searchInput.addEventListener("input", () => {

    renderTasks();

});


// =====================================
// INITIALISE APPLICATION
// =====================================

renderTasks();
