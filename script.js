document.addEventListener("DOMContentLoaded", function () {

    console.log("DoMate successfully loaded!");


    // ==================================================
    //                  LOCAL STORAGE KEY
    // ==================================================

    const STORAGE_KEY = "domate_tasks";

    let tasks = loadTasks();


    // ==================================================
    //                    HTML ELEMENTS
    // ==================================================

    const taskForm = document.getElementById("task-form");

    const taskList = document.getElementById("task-list");

    const taskTemplate =
        document.getElementById("task-card-template");

    const titleInput =
        document.getElementById("task-title");

    const descriptionInput =
        document.getElementById("task-description");

    const categoryInput =
        document.getElementById("task-category");

    const priorityInput =
        document.getElementById("task-priority");

    const dateInput =
        document.getElementById("task-date");

    const editTaskId =
        document.getElementById("edit-task-id");

    const submitTaskBtn =
        document.getElementById("submit-task-btn");

    const cancelEditBtn =
        document.getElementById("cancel-edit-btn");

    const formHeading =
        document.getElementById("form-heading");

    const taskFormSection =
        document.getElementById("task-form-section");


    // ==================================================
    //                    CURRENT DATE
    // ==================================================

    const today = new Date();

    document.getElementById("current-date").textContent =
        today.toLocaleDateString("en-US", {

            weekday: "long",
            year: "numeric",
            month: "long",
            day: "numeric"

        });


    // ==================================================
    //                   DYNAMIC GREETING
    // ==================================================

    const hour = today.getHours();

    const greeting = document.getElementById("greeting");

    if (hour < 12) {

        greeting.textContent =
            "Good morning! Let's make today productive.";

    } else if (hour < 18) {

        greeting.textContent =
            "Good afternoon! Keep moving forward.";

    } else {

        greeting.textContent =
            "Good evening! Finish your day strong.";

    }


    // ==================================================
    //                   MOBILE SIDEBAR
    // ==================================================

    const sidebar = document.getElementById("sidebar");

    const menuToggle =
        document.getElementById("menu-toggle");

    menuToggle.setAttribute("aria-expanded", "false");

    menuToggle.addEventListener("click", function () {

        const isOpen = sidebar.classList.toggle("open");

        menuToggle.setAttribute("aria-expanded", isOpen);

    });


    // Close sidebar when clicking outside

    document.addEventListener("click", function (event) {

        if (

            window.innerWidth <= 768 &&

            !sidebar.contains(event.target) &&

            !menuToggle.contains(event.target)

        ) {

            sidebar.classList.remove("open");

            menuToggle.setAttribute("aria-expanded", "false");

        }

    });


    // ==================================================
    //                   NEW TASK BUTTON
    // ==================================================

    document.getElementById("new-task-btn")
        .addEventListener("click", function () {

            resetTaskForm();

            taskFormSection.scrollIntoView({

                behavior: "smooth",
                block: "start"

            });

            titleInput.focus({

                preventScroll: true

            });

        });


    // ==================================================
    //                    FULL SCREEN
    // ==================================================

    const fullscreenBtn =
        document.getElementById("fullscreen-btn");

    const fullscreenIcon =
        document.getElementById("fullscreen-icon");


    if (fullscreenBtn && fullscreenIcon) {

        if (!document.fullscreenEnabled) {

            fullscreenBtn.disabled = true;

            fullscreenBtn.title =
                "Full screen unavailable";

        }


        fullscreenBtn.addEventListener("click", async function () {

            try {

                if (!document.fullscreenElement) {

                    await document.documentElement
                        .requestFullscreen();

                } else {

                    await document.exitFullscreen();

                }

            } catch (error) {

                console.error(error);

                showToast(

                    "Full screen mode is unavailable.",

                    "error"

                );

            }

        });


        document.addEventListener("fullscreenchange", function () {

            const isFullscreen =
                Boolean(document.fullscreenElement);

            fullscreenIcon.classList.toggle(
                "fa-expand",
                !isFullscreen
            );

            fullscreenIcon.classList.toggle(
                "fa-compress",
                isFullscreen
            );

            fullscreenBtn.classList.toggle(
                "active",
                isFullscreen
            );

            const label = isFullscreen

                ? "Exit Full Screen"

                : "Enter Full Screen";

            fullscreenBtn.title = label;

            fullscreenBtn.setAttribute(
                "aria-label",
                label
            );

        });

    }


    // ==================================================
    //                 ADD OR UPDATE TASK
    // ==================================================

    taskForm.addEventListener("submit", function (event) {

        event.preventDefault();


        // Get form values

        const title = titleInput.value.trim();

        const description = descriptionInput.value.trim();

        const category = categoryInput.value;

        const priority = priorityInput.value;

        const date = dateInput.value;

        const editingId = editTaskId.value;


        // Validate task title

        if (title === "") {

            showToast(

                "Please enter a task title.",

                "error"

            );

            titleInput.focus();

            return;

        }

        let successMessage;


        // ================= UPDATE TASK =================

        if (editingId !== "") {

            const task = tasks.find(function (item) {

                return String(item.id) === editingId;

            });


            if (!task) {

                showToast("Task not found.", "error");

                resetTaskForm();

                return;

            }


            // Update task details

            task.title = title;

            task.description = description;

            task.category = category;

            task.priority = priority;

            task.date = date;

            successMessage = "Task updated successfully!";

        }


        // ================= ADD TASK =================

        else {

            const newTask = {

                id: Date.now(),

                title: title,

                description: description,

                category: category,

                priority: priority,

                date: date,

                completed: false,

                createdAt: new Date().toISOString()

            };


            // Ensure unique task ID

            while (tasks.some(function (item) {

                return item.id === newTask.id;

            })) {

                newTask.id++;

            }


            // Add task to array

            tasks.unshift(newTask);

            successMessage = "Task added successfully!";

        }


        // Save and refresh dashboard

        refreshDashboard(successMessage);

        resetTaskForm();


        // Scroll to task list

        document.getElementById("task-list-section")
            .scrollIntoView({

                behavior: "smooth",

                block: "start"

            });

    });


    // ==================================================
    //                    RENDER TASKS
    // ==================================================

    function renderTasks() {

        taskList.innerHTML = "";


        // Empty state

        if (tasks.length === 0) {

            taskList.innerHTML = `

                <div class="empty-state">

                    <i class="fa-solid fa-clipboard-list"></i>

                    <h3>No Tasks Yet</h3>

                    <p>
                        Add your first task to get started.
                    </p>

                </div>

            `;

            return;

        }


        // Display task cards

        tasks.forEach(function (task) {

            const card =
                taskTemplate.content.cloneNode(true);

            const taskCard =
                card.querySelector(".task-card");


            // Task ID

            taskCard.dataset.id = task.id;


            // Priority border

            taskCard.classList.add(

                "priority-" + task.priority.toLowerCase()

            );


            // Task title

            card.querySelector(".task-title")
                .textContent = task.title;


            // Description

            const descriptionElement =
                card.querySelector(".task-description");

            descriptionElement.textContent =
                task.description;

            descriptionElement.hidden =
                !task.description;


            // ================= CATEGORY =================

            const categoryBadge =
                card.querySelector(".task-category");

            categoryBadge.classList.add(

                task.category.toLowerCase()

            );

            card.querySelector(".category-text")
                .textContent = task.category;


            // Category icons

            const categoryIcons = {

                Education: "fa-graduation-cap",

                Work: "fa-briefcase",

                Personal: "fa-user",

                Other: "fa-layer-group"

            };

            categoryBadge.querySelector("i").className =

                "fa-solid " +

                (categoryIcons[task.category] || "fa-layer-group");


            // ================= PRIORITY =================

            const priorityBadge =
                card.querySelector(".task-priority");

            priorityBadge.classList.add(

                task.priority.toLowerCase()

            );

            card.querySelector(".priority-text")
                .textContent = task.priority + " Priority";


            // ================= DEADLINE =================

            card.querySelector(".deadline-text")
                .textContent = formatDate(task.date);


            // ================= COMPLETION =================

            const checkbox =
                card.querySelector(".task-checkbox");

            checkbox.disabled = false;

            checkbox.checked = task.completed;

            checkbox.setAttribute(

                "aria-label",

                "Complete task: " + task.title

            );


            if (task.completed) {

                taskCard.classList.add("completed");

            }


            checkbox.addEventListener("change", function () {

                toggleTaskCompletion(task.id);

            });


            // ================= EDIT BUTTON =================

            const editButton =
                card.querySelector(".edit-task-btn");

            editButton.disabled = false;

            editButton.addEventListener("click", function () {

                editTask(task.id);

            });


            // ================= DELETE BUTTON =================

            const deleteButton =
                card.querySelector(".delete-task-btn");

            deleteButton.disabled = false;

            deleteButton.addEventListener("click", function () {

                deleteTask(task.id);

            });


            // Add card to task list

            taskList.appendChild(card);

        });

    }


    // ==================================================
    //                     EDIT TASK
    // ==================================================

    function editTask(id) {

        const task = tasks.find(function (item) {

            return item.id === id;

        });


        if (!task) {

            showToast("Task not found.", "error");

            return;

        }


        // Fill task form

        editTaskId.value = task.id;

        titleInput.value = task.title;

        descriptionInput.value = task.description;

        categoryInput.value = task.category;

        priorityInput.value = task.priority;

        dateInput.value = task.date;


        // Change form heading

        formHeading.textContent = "Edit Task";


        // Change submit button

        submitTaskBtn.innerHTML = `

            <i class="fa-solid fa-floppy-disk"></i>

            Save Changes

        `;


        // Show cancel button

        cancelEditBtn.hidden = false;


        // Apply editing style

        taskFormSection.classList.add("editing-mode");


        // Scroll to form

        taskFormSection.scrollIntoView({

            behavior: "smooth",

            block: "start"

        });

        titleInput.focus({

            preventScroll: true

        });

    }


    // ==================================================
    //                    DELETE TASK
    // ==================================================

    function deleteTask(id) {

        const task = tasks.find(function (item) {

            return item.id === id;

        });


        if (!task) {

            showToast("Task not found.", "error");

            return;

        }


        // Ask for confirmation

        const confirmed = confirm(

            'Are you sure you want to delete "' +

            task.title +

            '"?'

        );


        if (!confirmed) {

            return;

        }


        // Remove task from array

        tasks = tasks.filter(function (item) {

            return item.id !== id;

        });


        // Reset form if deleting the task being edited

        if (editTaskId.value === String(id)) {

            resetTaskForm();

        }


        // Save updated tasks

        refreshDashboard("Task deleted successfully!");

    }


    // ==================================================
    //              COMPLETE / UNCOMPLETE TASK
    // ==================================================

    function toggleTaskCompletion(id) {

        const task = tasks.find(function (item) {

            return item.id === id;

        });


        if (!task) {

            showToast("Task not found.", "error");

            return;

        }


        // Toggle completion status

        task.completed = !task.completed;


        // Save completion status

        const message = task.completed

            ? "Great job! Task completed."

            : "Task moved back to pending.";

        refreshDashboard(message);

    }


    // ==================================================
    //                   RESET TASK FORM
    // ==================================================

    function resetTaskForm() {

        taskForm.reset();

        editTaskId.value = "";

        formHeading.textContent = "Create New Task";

        submitTaskBtn.innerHTML = `

            <i class="fa-solid fa-plus"></i>

            Add Task

        `;

        cancelEditBtn.hidden = true;

        taskFormSection.classList.remove("editing-mode");

    }


    // ==================================================
    //                   CANCEL EDITING
    // ==================================================

    cancelEditBtn.addEventListener("click", function () {

        resetTaskForm();

        showToast("Editing cancelled.");

    });


    // ==================================================
    //                     FORMAT DATE
    // ==================================================

    function formatDate(dateString) {

        if (!dateString) {

            return "No deadline";

        }

        const date = new Date(

            dateString + "T00:00:00"

        );

        return date.toLocaleDateString("en-US", {

            month: "short",

            day: "numeric",

            year: "numeric"

        });

    }


    // ==================================================
    //                  UPDATE STATISTICS
    // ==================================================

    function updateStatistics() {


        // Total tasks

        const total = tasks.length;


        // Completed tasks

        const completed = tasks.filter(function (task) {

            return task.completed;

        }).length;


        // Pending tasks

        const pending = total - completed;


        // Current local date

        const now = new Date();

        const todayString =

            now.getFullYear() + "-" +

            String(now.getMonth() + 1)
                .padStart(2, "0") + "-" +

            String(now.getDate())
                .padStart(2, "0");


        // Overdue tasks

        const overdue = tasks.filter(function (task) {

            return (

                !task.completed &&

                task.date &&

                task.date < todayString

            );

        }).length;


        // Update statistics cards

        document.getElementById("total-count")
            .textContent = total;

        document.getElementById("completed-count")
            .textContent = completed;

        document.getElementById("pending-count")
            .textContent = pending;

        document.getElementById("overdue-count")
            .textContent = overdue;


        // Calculate progress

        const percentage = total === 0

            ? 0

            : Math.round((completed / total) * 100);


        document.getElementById("progress-percentage")
            .textContent = percentage + "%";

        document.getElementById("progress-fill")
            .style.width = percentage + "%";

        document.querySelector(".progress-track")
            .setAttribute("aria-valuenow", percentage);

        document.getElementById("progress-message")
            .textContent =

            completed +

            " of " +

            total +

            " tasks completed.";

    }


    // ==================================================
    //                 TOAST NOTIFICATIONS
    // ==================================================

    function showToast(message, type = "success") {

        const container =
            document.getElementById("toast-container");

        const toast = document.createElement("div");

        toast.className = "toast " + type;


        const icon = document.createElement("i");

        icon.className = type === "error"

            ? "fa-solid fa-circle-exclamation"

            : "fa-solid fa-circle-check";


        const text = document.createElement("span");

        text.textContent = message;


        toast.appendChild(icon);

        toast.appendChild(text);

        container.appendChild(toast);


        // Remove after 3 seconds

        setTimeout(function () {

            toast.remove();

        }, 3000);

    }


    // ==================================================
    //              PHASE 06: LOCAL STORAGE
    // ==================================================


    // ================= SAVE TASKS =================

    function saveTasks() {

        try {

            localStorage.setItem(

                STORAGE_KEY,

                JSON.stringify(tasks)

            );

            console.log("DoMate tasks saved successfully!");

            return true;

        } catch (error) {

            console.error("Error saving tasks:", error);

            return false;

        }

    }


    // ================= LOAD TASKS =================

    function loadTasks() {

        try {

            const savedTasks =
                localStorage.getItem(STORAGE_KEY);


            // No saved tasks

            if (!savedTasks) {

                return [];

            }


            // Convert JSON into array

            const parsedTasks = JSON.parse(savedTasks);


            // Validate storage data

            if (!Array.isArray(parsedTasks)) {

                console.error("Invalid saved task data.");

                return [];

            }


            // Restore valid task records

            return parsedTasks.filter(function (task) {

                return task &&

                    typeof task.id === "number" &&

                    typeof task.title === "string" &&

                    typeof task.description === "string" &&

                    ["Education", "Work", "Personal", "Other"]
                        .includes(task.category) &&

                    ["Low", "Medium", "High"]
                        .includes(task.priority) &&

                    typeof task.date === "string" &&

                    typeof task.completed === "boolean";

            });

        } catch (error) {

            console.error("Error loading saved tasks:", error);

            return [];

        }

    }


    // ================= REFRESH DASHBOARD =================

    function refreshDashboard(message) {


        // Save tasks

        const saved = saveTasks();


        // Update interface

        renderTasks();

        updateStatistics();


        // Show appropriate notification

        if (saved) {

            showToast(message);

        } else {

            showToast(

                "Task changed, but browser storage could not be saved.",

                "error"

            );

        }

    }


    // ==================================================
    //              PENDING PHASE FEATURES
    // ==================================================

    const pendingControls = document.querySelectorAll(

        ".nav-link:not([data-view='dashboard']), " +

        ".category-link, " +

        ".filter-btn, " +

        "#search-task, " +

        "#filter-priority, " +

        "#sort-tasks, " +

        "#prev-month, " +

        "#next-month"

    );

    pendingControls.forEach(function (control) {

        control.disabled = true;

        control.title = "Available in an upcoming phase";

        control.style.cursor = "not-allowed";

    });


    // Dashboard navigation

    document.querySelector(
        '.nav-link[data-view="dashboard"]'
    ).addEventListener("click", function () {

        window.scrollTo({

            top: 0,

            behavior: "smooth"

        });

        sidebar.classList.remove("open");

        menuToggle.setAttribute("aria-expanded", "false");

    });


    // ==================================================
    //               INITIALIZE APPLICATION
    // ==================================================

    renderTasks();

    updateStatistics();

    console.log("Restored tasks:", tasks.length);


}); // End of DOMContentLoaded