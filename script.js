const taskInput = document.querySelector(".todo-input input");
const searchInput = document.querySelector(".search input");
const addBtn = document.querySelector(".add-btn");
const deleteAllBtn = document.querySelector(".delete-btn");
const tasksList = document.querySelector(".tasks-list");
const total = document.querySelector(".total");

// Count the tasks that are actually in the list, so the number is always right
function updateTotal() {
    total.textContent = `Total tasks: ${tasksList.children.length}`;
}

// Remember the task titles in the browser so they survive a refresh
function saveTasks() {
    const titles = [...tasksList.querySelectorAll("span")].map((span) => span.textContent);
    localStorage.setItem("tasks", JSON.stringify(titles));
}

// Replace the sample tasks from index.html with the saved ones, if there are any saved
function loadTasks() {
    const saved = localStorage.getItem("tasks");
    if (saved === null) return;

    tasksList.replaceChildren(...JSON.parse(saved).map(createTask));
}

// Call this after every change to the list
function tasksChanged() {
    updateTotal();
    saveTasks();
}

// Hide the tasks that don't contain the search text. They stay in the list and stay saved
function filterTasks() {
    const search = searchInput.value.trim().toLowerCase();

    for (const li of tasksList.children) {
        const title = li.querySelector("span").textContent.toLowerCase();
        li.hidden = !title.includes(search);
    }
}

// Build the same HTML structure that the tasks in index.html use
function createTask(title) {
    const li = document.createElement("li");
    li.innerHTML = `
        <div class="task-container">
            <label class="task-label">
                <input type="checkbox" class="checkbox">
                <span></span>
            </label>
            <button class="delete-task-btn" aria-label="Delete task">
                <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
                    <path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                </svg>
            </button>
        </div>
    `;
    // textContent makes sure whatever the user types is shown as plain text, not run as HTML
    li.querySelector("span").textContent = title;
    return li;
}

function addTask() {
    const title = taskInput.value.trim();
    if (title === "") return;

    tasksList.append(createTask(title));
    taskInput.value = "";
    // Clear the search so the new task is never hidden by it
    searchInput.value = "";
    filterTasks();
    taskInput.focus();
    tasksChanged();
}

addBtn.addEventListener("click", addTask);

taskInput.addEventListener("keydown", (event) => {
    // isComposing: Enter is only confirming a character in some keyboards (e.g. Japanese)
    if (event.key === "Enter" && !event.isComposing) addTask();
});

searchInput.addEventListener("input", filterTasks);

// One listener on the list handles every delete button, including ones added later
tasksList.addEventListener("click", (event) => {
    const deleteBtn = event.target.closest(".delete-task-btn");
    if (!deleteBtn) return;

    deleteBtn.closest("li").remove();
    tasksChanged();
});

deleteAllBtn.addEventListener("click", () => {
    tasksList.replaceChildren();
    tasksChanged();
});

loadTasks();
updateTotal();
filterTasks();
