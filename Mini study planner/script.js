// ---------- OPENING SCREEN ----------
const startBtn = document.getElementById("startBtn");
const openingScreen = document.getElementById("openingScreen");
const planner = document.getElementById("planner");

startBtn.onclick = () => {
    openingScreen.classList.add("hidden");
    planner.classList.remove("hidden");
};

// ---------- ADD TASK ----------
const addTaskBtn = document.getElementById("addTaskBtn");
const newTaskInput = document.getElementById("newTask");
const categorySelect = document.getElementById("categorySelect");

addTaskBtn.onclick = () => {
    const text = newTaskInput.value.trim();
    const dueDate = document.getElementById("taskDate").value;

    if (text === "") return;

    addTask(text, categorySelect.value, false, "", dueDate);

    newTaskInput.value = "";
    document.getElementById("taskDate").value = "";
};

// ---------- CREATE TASK FUNCTION ----------
function addTask(text, columnId, done = false, description = "", dueDate = "") {

    const column = document.getElementById(columnId);
    const tasksList = column.querySelector(".tasksList");

    const task = document.createElement("div");
    task.className = "task";
    task.draggable = true;

    // RANDOM PASTEL COLOR
    const colors = ["#FFDAB9", "#E6E6FA", "#B0E0E6", "#98FB98", "#FFE4E1"];
    task.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];

    // TASK TEXT
    const taskTextEl = document.createElement("span");
    taskTextEl.textContent = text;

    if (done) taskTextEl.classList.add("done");

    taskTextEl.style.flexGrow = "1";
    taskTextEl.style.cursor = "pointer";

    // EDIT TASK TEXT
    taskTextEl.onclick = () => {

        const newText = prompt("Edit task text:", taskTextEl.textContent);

        if (newText !== null && newText.trim() !== "") {
            taskTextEl.textContent = newText;
            saveTasks();
        }

    };

    // DESCRIPTION BUTTON
    const descBtn = document.createElement("button");
    descBtn.textContent = "info";

    styleButton(descBtn, "#FFD700", "#FFC300");

    descBtn.onclick = () => {

        const currentDesc = task.dataset.description || "";

        const infoText =
            `Task: ${taskTextEl.textContent}\n` +
            `Due: ${dueDate || "No date"}\n` +
            `Description: ${currentDesc || "None"}`;

        const newDesc = prompt(infoText, currentDesc);

        if (newDesc !== null) {
            task.dataset.description = newDesc;
            taskTextEl.title = newDesc;
            saveTasks();
        }

    };

    // DELETE BUTTON
    const deleteBtn = document.createElement("button");
    deleteBtn.textContent = "delete";

    styleButton(deleteBtn, "#FF6B6B", "#FF3B3B");

    deleteBtn.onclick = () => {
        task.remove();
        saveTasks();
    };

    // MARK DONE
    taskTextEl.ondblclick = () => {
        taskTextEl.classList.toggle("done");
        saveTasks();
    };

    // DUE DATE
    if (dueDate) {

        const dateEl = document.createElement("span");

        dateEl.textContent = "date:" + dueDate;
        dateEl.style.marginLeft = "5px";
        dateEl.style.fontSize = "0.85em";
        dateEl.style.color = "#555";

        task.appendChild(dateEl);
    }

    task.dataset.description = description;

    // ADD ELEMENTS
    task.appendChild(taskTextEl);
    task.appendChild(descBtn);
    task.appendChild(deleteBtn);

    tasksList.appendChild(task);

    // DRAG START
    task.addEventListener("dragstart", e => {

        e.dataTransfer.setData("text/plain", text);
        e.dataTransfer.setData("text/columnId", columnId);
        e.dataTransfer.setData("text/done", done);
        e.dataTransfer.setData("text/description", task.dataset.description || "");
        e.dataTransfer.setData("text/dueDate", dueDate);

        task.classList.add("dragging");

    });

    // DRAG END
    task.addEventListener("dragend", () => {
        task.classList.remove("dragging");
    });

    saveTasks();
}

// ---------- ENABLE DROP ----------
document.querySelectorAll(".column").forEach(column => {

    column.addEventListener("dragover", e => e.preventDefault());

    column.addEventListener("drop", e => {

        e.preventDefault();

        const text = e.dataTransfer.getData("text/plain");
        const fromColumnId = e.dataTransfer.getData("text/columnId");
        const done = e.dataTransfer.getData("text/done") === "true";
        const description = e.dataTransfer.getData("text/description");
        const dueDate = e.dataTransfer.getData("text/dueDate");

        if (column.id !== fromColumnId) {

            addTask(text, column.id, done, description, dueDate);

            const fromColumn = document.getElementById(fromColumnId);

            const tasks = Array.from(fromColumn.querySelectorAll(".task"));

            const original = tasks.find(
                t => t.querySelector("span").textContent === text
            );

            if (original) original.remove();
        }

    });

});

// ---------- SAVE TASKS ----------
function saveTasks() {

    const allTasks = {};

    document.querySelectorAll(".column").forEach(column => {

        const columnId = column.id;
        const tasks = [];

        column.querySelectorAll(".task").forEach(task => {

            const span = task.querySelector("span");

            tasks.push({
                text: span.textContent,
                done: span.classList.contains("done"),
                description: task.dataset.description || "",
                dueDate: ""
            });

        });

        allTasks[columnId] = tasks;

    });

    localStorage.setItem("tasks", JSON.stringify(allTasks));

}

// ---------- LOAD TASKS ----------
function loadTasks() {

    const saved = localStorage.getItem("tasks");

    if (!saved) return;

    const allTasks = JSON.parse(saved);

    for (let columnId in allTasks) {

        allTasks[columnId].forEach(taskData => {

            addTask(
                taskData.text,
                columnId,
                taskData.done,
                taskData.description,
                taskData.dueDate
            );

        });

    }

}

// ---------- CATEGORY RENAME ----------
function setupCategoryRename() {

    document.querySelectorAll(".categoryTitle").forEach(title => {

        title.onclick = () => {

            const newName = prompt("Rename category:", title.textContent);

            if (newName && newName.trim() !== "") {

                title.textContent = newName;

                saveCategoryNames();

            }

        };

    });

}

// ---------- SAVE CATEGORY NAMES ----------
function saveCategoryNames() {

    const names = [];

    document.querySelectorAll(".categoryTitle").forEach(title => {

        names.push(title.textContent);

    });

    localStorage.setItem("categoryNames", JSON.stringify(names));

}

// ---------- LOAD CATEGORY NAMES ----------
function loadCategoryNames() {

    const saved = localStorage.getItem("categoryNames");

    if (!saved) return;

    const names = JSON.parse(saved);

    document.querySelectorAll(".categoryTitle").forEach((title, index) => {

        if (names[index]) {
            title.textContent = names[index];
        }

    });

}

// ---------- BUTTON STYLE ----------
function styleButton(btn, color, hoverColor) {

    btn.style.backgroundColor = color;
    btn.style.color = "white";
    btn.style.border = "none";
    btn.style.borderRadius = "4px";
    btn.style.padding = "2px 6px";
    btn.style.fontWeight = "bold";
    btn.style.cursor = "pointer";

    btn.onmouseover = () => btn.style.backgroundColor = hoverColor;
    btn.onmouseout = () => btn.style.backgroundColor = color;

}

// ---------- LOAD ON START ----------
loadTasks();
loadCategoryNames();
setupCategoryRename();
