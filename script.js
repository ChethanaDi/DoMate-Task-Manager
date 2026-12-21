document.addEventListener("DOMContentLoaded", function () {

    console.log("DoMate successfully loaded!");


    // ==================================================
    //                  LOCAL STORAGE
    // ==================================================

    const STORAGE_KEY = "domate_tasks";

    let tasks = loadTasks();


    // ==================================================
    //                  FILTER VARIABLES
    // ==================================================

    let currentStatus = "all";

    let currentCategory = "all";

    let currentPriority = "all";


    // ==================================================
    //                  HTML ELEMENTS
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

    const taskListSection =
        document.getElementById("task-list-section");

    const priorityFilter =
        document.getElementById("filter-priority");

    const pageTitle =
        document.getElementById("page-title");


    // ==================================================
    //                  DATE AND GREETING
    // ==================================================

    const today = new Date();

    document.getElementById("current-date").textContent =
        today.toLocaleDateString("en-US", {

            weekday: "long",
            year: "numeric",
            month: "long",
            day: "numeric"

        });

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
    //                  MOBILE SIDEBAR
    // ==================================================

    const sidebar = document.getElementById("sidebar");

    const menuToggle =
        document.getElementById("menu-toggle");

    menuToggle.addEventListener("click", function () {

        const isOpen = sidebar.classList.toggle("open");

        menuToggle.setAttribute("aria-expanded", isOpen);

    });

    document.addEventListener("click", function (event) {

        if (

            window.innerWidth <= 768 &&

            !sidebar.contains(event.target) &&

            !menuToggle.contains(event.target)

        ) {

            closeSidebar();

        }

    });

    function closeSidebar() {

        sidebar.classList.remove("open");

        menuToggle.setAttribute("aria-expanded", "false");

    }


    // ==================================================
    //                  NEW TASK BUTTON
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
    //                  FULL SCREEN
    // ==================================================

    const fullscreenBtn =
        document.getElementById("fullscreen-btn");

    const fullscreenIcon =
        document.getElementById("fullscreen-icon");

    if (fullscreenBtn && fullscreenIcon) {

        if (!document.fullscreenEnabled) {

            fullscreenBtn.disabled = true;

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
                    "Full screen unavailable.",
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
    //                  ADD OR UPDATE TASK
    // ==================================================

    taskForm.addEventListener("submit", function (event) {

        event.preventDefault();


        const title = titleInput.value.trim();

        const description = descriptionInput.value.trim();

        const category = categoryInput.value;

        const priority = priorityInput.value;

        const date = dateInput.value;

        const editingId = editTaskId.value;


        // Validate task

        if (title === "") {

            showToast(
                "Please enter a task title.",
                "error"
            );

            titleInput.focus();

            return;

        }

        let message;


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

            task.title = title;

            task.description = description;

            task.category = category;

            task.priority = priority;

            task.date = date;

            message = "Task updated successfully!";

        }


        // ================= CREATE TASK =================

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

            while (tasks.some(item => item.id === newTask.id)) {

                newTask.id++;

            }

            tasks.unshift(newTask);

            message = "Task added successfully!";

        }


        // Show all tasks after saving

        resetFilters();

        refreshDashboard(message);

        resetTaskForm();

        scrollToTasks();

    });


    // ==================================================
    //                  FILTER TASKS
    // ==================================================

    function getFilteredTasks() {

        const todayString = getTodayString();

        return tasks.filter(function (task) {


            // Status filter

            if (

                currentStatus === "pending" &&

                task.completed

            ) {

                return false;

            }


            if (

                currentStatus === "completed" &&

                !task.completed

            ) {

                return false;

            }


            if (currentStatus === "overdue") {

                if (

                    task.completed ||

                    !task.date ||

                    task.date >= todayString

                ) {

                    return false;

                }

            }


            // Category filter

            if (

                currentCategory !== "all" &&

                task.category !== currentCategory

            ) {

                return false;

            }


            // Priority filter

            if (

                currentPriority !== "all" &&

                task.priority !== currentPriority

            ) {

                return false;

            }

            return true;

        });

    }


    // ==================================================
    //                  RENDER TASKS
    // ==================================================

    function renderTasks() {

        taskList.innerHTML = "";

        const filteredTasks = getFilteredTasks();


        // Empty state

        if (filteredTasks.length === 0) {

            const heading = tasks.length === 0

                ? "No Tasks Yet"

                : "No Matching Tasks";

            const message = tasks.length === 0

                ? "Add your first task to get started."

                : "There are no tasks matching this filter.";

            taskList.innerHTML = `

                <div class="empty-state">

                    <i class="fa-solid fa-clipboard-list"></i>

                    <h3>${heading}</h3>

                    <p>${message}</p>

                </div>

            `;

            return;

        }


        // Render filtered tasks

        filteredTasks.forEach(function (task) {

            const card =
                taskTemplate.content.cloneNode(true);

            const taskCard =
                card.querySelector(".task-card");

            taskCard.dataset.id = task.id;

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


            // Category

            const categoryBadge =
                card.querySelector(".task-category");

            categoryBadge.classList.add(

                task.category.toLowerCase()

            );

            card.querySelector(".category-text")
                .textContent = task.category;


            const categoryIcons = {

                Education: "fa-graduation-cap",

                Work: "fa-briefcase",

                Personal: "fa-user",

                Other: "fa-layer-group"

            };

            categoryBadge.querySelector("i").className =

                "fa-solid " +

                (categoryIcons[task.category] || "fa-layer-group");


            // Priority

            card.querySelector(".task-priority")
                .classList.add(

                    task.priority.toLowerCase()

                );

            card.querySelector(".priority-text")
                .textContent = task.priority + " Priority";


            // ================= DEADLINE STATUS =================

            const deadlineBadge =
                card.querySelector(".task-deadline");

            const deadlineText =
                card.querySelector(".deadline-text");

            const todayString = getTodayString();

            deadlineText.textContent = formatDate(task.date);


            if (task.completed) {

                taskCard.classList.add("completed");

                deadlineBadge.classList.add("finished");

            } else if (task.date && task.date < todayString) {

                taskCard.classList.add("overdue-task");

                deadlineBadge.classList.add("overdue");

                deadlineText.textContent =

                    formatDate(task.date) + " - Overdue";

            } else if (task.date === todayString) {

                taskCard.classList.add("due-today-task");

                deadlineBadge.classList.add("due-today");

                deadlineText.textContent = "Due Today";

            } else if (task.date) {

                deadlineBadge.classList.add("upcoming");

            }


            // ================= COMPLETE TASK =================

            const checkbox =
                card.querySelector(".task-checkbox");

            checkbox.disabled = false;

            checkbox.checked = task.completed;

            checkbox.setAttribute(

                "aria-label",

                "Complete task: " + task.title

            );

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


            // Add task to list

            taskList.appendChild(card);

        });

    }


    // ==================================================
    //                  SIDEBAR NAVIGATION
    // ==================================================

    const navLinks =
        document.querySelectorAll(".nav-link");

    const categoryLinks =
        document.querySelectorAll(".category-link");

    const filterButtons =
        document.querySelectorAll(".filter-btn");


    navLinks.forEach(function (button) {

        button.addEventListener("click", function () {

            const view = button.dataset.view;


            // Calendar will be implemented in Phase 08

            if (view === "calendar") {

                return;

            }


            // Reset category and priority

            currentCategory = "all";

            currentPriority = "all";

            priorityFilter.value = "all";


            // Set status filter

            currentStatus = view === "dashboard"

                ? "all"

                : view;


            // Update active navigation

            clearActiveNavigation();

            button.classList.add("active");


            // Set page title

            const titles = {

                dashboard: "My Dashboard",

                all: "All Tasks",

                pending: "Pending Tasks",

                completed: "Completed Tasks",

                overdue: "Overdue Tasks"

            };

            pageTitle.textContent = titles[view];


            // Display matching tasks

            syncFilterTabs();

            renderTasks();

            closeSidebar();


            if (view === "dashboard") {

                window.scrollTo({

                    top: 0,

                    behavior: "smooth"

                });

            } else {

                scrollToTasks();

            }

        });

    });


    // ==================================================
    //                  CATEGORY FILTERING
    // ==================================================

    categoryLinks.forEach(function (button) {

        button.addEventListener("click", function () {

            currentCategory = button.dataset.category;

            currentStatus = "all";

            currentPriority = "all";

            priorityFilter.value = "all";


            clearActiveNavigation();

            button.classList.add("active");

            pageTitle.textContent =

                currentCategory + " Tasks";


            syncFilterTabs();

            renderTasks();

            closeSidebar();

            scrollToTasks();

        });

    });


    // ==================================================
    //                  FILTER TABS
    // ==================================================

    filterButtons.forEach(function (button) {

        button.addEventListener("click", function () {

            currentStatus = button.dataset.filter;

            clearActiveNavigation();


            // Keep category highlighted if selected

            if (currentCategory !== "all") {

                const categoryButton =
                    document.querySelector(

                        `.category-link[data-category="${currentCategory}"]`

                    );

                if (categoryButton) {

                    categoryButton.classList.add("active");

                }

                pageTitle.textContent =
                    currentCategory + " Tasks";

            } else {

                const navButton = document.querySelector(

                    `.nav-link[data-view="${currentStatus}"]`

                );

                if (navButton) {

                    navButton.classList.add("active");

                }

                const titles = {

                    all: "All Tasks",

                    pending: "Pending Tasks",

                    completed: "Completed Tasks"

                };

                pageTitle.textContent = titles[currentStatus];

            }


            syncFilterTabs();

            renderTasks();

        });

    });


    // ==================================================
    //                  PRIORITY FILTER
    // ==================================================

    priorityFilter.addEventListener("change", function () {

        currentPriority = priorityFilter.value;

        renderTasks();

    });


    // ==================================================
    //                  FILTER HELPER FUNCTIONS
    // ==================================================

    function clearActiveNavigation() {

        navLinks.forEach(function (button) {

            button.classList.remove("active");

        });

        categoryLinks.forEach(function (button) {

            button.classList.remove("active");

        });

    }


    function syncFilterTabs() {

        filterButtons.forEach(function (button) {

            button.classList.toggle(

                "active",

                button.dataset.filter === currentStatus

            );

        });

    }


    function resetFilters() {

        currentStatus = "all";

        currentCategory = "all";

        currentPriority = "all";

        priorityFilter.value = "all";

        pageTitle.textContent = "My Dashboard";

        clearActiveNavigation();

        document.querySelector(

            '.nav-link[data-view="dashboard"]'

        ).classList.add("active");

        syncFilterTabs();

    }


    function scrollToTasks() {

        taskListSection.scrollIntoView({

            behavior: "smooth",

            block: "start"

        });

    }


    // ==================================================
    //                  EDIT TASK
    // ==================================================

    function editTask(id) {

        const task = tasks.find(item => item.id === id);

        if (!task) {

            showToast("Task not found.", "error");

            return;

        }


        editTaskId.value = task.id;

        titleInput.value = task.title;

        descriptionInput.value = task.description;

        categoryInput.value = task.category;

        priorityInput.value = task.priority;

        dateInput.value = task.date;


        formHeading.textContent = "Edit Task";

        submitTaskBtn.innerHTML = `

            <i class="fa-solid fa-floppy-disk"></i>

            Save Changes

        `;

        cancelEditBtn.hidden = false;

        taskFormSection.classList.add("editing-mode");


        taskFormSection.scrollIntoView({

            behavior: "smooth",

            block: "start"

        });

        titleInput.focus({ preventScroll: true });

    }


    // ==================================================
    //                  DELETE TASK
    // ==================================================

    function deleteTask(id) {

        const task = tasks.find(item => item.id === id);

        if (!task) {

            showToast("Task not found.", "error");

            return;

        }

        const confirmed = confirm(

            'Are you sure you want to delete "' +

            task.title +

            '"?'

        );

        if (!confirmed) {

            return;

        }


        tasks = tasks.filter(item => item.id !== id);


        if (editTaskId.value === String(id)) {

            resetTaskForm();

        }


        refreshDashboard("Task deleted successfully!");

    }


    // ==================================================
    //                  COMPLETE TASK
    // ==================================================

    function toggleTaskCompletion(id) {

        const task = tasks.find(item => item.id === id);

        if (!task) {

            showToast("Task not found.", "error");

            return;

        }


        task.completed = !task.completed;

        const message = task.completed

            ? "Great job! Task completed."

            : "Task moved back to pending.";

        refreshDashboard(message);

    }


    // ==================================================
    //                  RESET FORM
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


    cancelEditBtn.addEventListener("click", function () {

        resetTaskForm();

        showToast("Editing cancelled.");

    });


    // ==================================================
    //                  DATE HELPER FUNCTIONS
    // ==================================================

    function getTodayString() {

        const now = new Date();

        return now.getFullYear() + "-" +

            String(now.getMonth() + 1).padStart(2, "0") + "-" +

            String(now.getDate()).padStart(2, "0");

    }


    function formatDate(dateString) {

        if (!dateString) {

            return "No deadline";

        }

        const date = new Date(dateString + "T00:00:00");

        return date.toLocaleDateString("en-US", {

            month: "short",

            day: "numeric",

            year: "numeric"

        });

    }


    function getDayDifference(dateString) {

        const parts = dateString.split("-").map(Number);

        const target = Date.UTC(

            parts[0],

            parts[1] - 1,

            parts[2]

        );

        const now = new Date();

        const current = Date.UTC(

            now.getFullYear(),

            now.getMonth(),

            now.getDate()

        );

        return Math.round((target - current) / 86400000);

    }


    // ==================================================
    //                  UPCOMING DEADLINES
    // ==================================================

    function renderUpcomingTasks() {

        const upcomingContainer =
            document.getElementById("upcoming-tasks");

        upcomingContainer.innerHTML = "";

        const todayString = getTodayString();


        // Find unfinished tasks due today or later

        const upcoming = tasks.filter(function (task) {

            return (

                !task.completed &&

                task.date &&

                task.date >= todayString

            );

        });


        // Sort by nearest date

        upcoming.sort(function (a, b) {

            return a.date.localeCompare(b.date);

        });


        // Empty state

        if (upcoming.length === 0) {

            const message = document.createElement("p");

            message.textContent = "No upcoming deadlines.";

            upcomingContainer.appendChild(message);

            return;

        }


        // Display the five nearest deadlines

        upcoming.slice(0, 5).forEach(function (task) {

            const card = document.createElement("div");

            card.className = "upcoming-task";


            const deadline =
                new Date(task.date + "T00:00:00");

            const daysLeft = getDayDifference(task.date);


            // Date box

            const dateBox = document.createElement("div");

            dateBox.className = "upcoming-date";


            const day = document.createElement("strong");

            day.textContent = deadline.getDate();


            const month = document.createElement("span");

            month.textContent = deadline.toLocaleDateString(

                "en-US",

                { month: "short" }

            );

            dateBox.append(day, month);


            // Task information

            const info = document.createElement("div");

            info.className = "upcoming-info";


            const title = document.createElement("h4");

            title.textContent = task.title;


            const countdown = document.createElement("p");

            if (daysLeft === 0) {

                countdown.textContent = "Due Today";

                card.classList.add("today");

            } else if (daysLeft === 1) {

                countdown.textContent = "Due Tomorrow";

            } else {

                countdown.textContent =

                    "In " + daysLeft + " days";

            }


            info.append(title, countdown);

            card.append(dateBox, info);

            upcomingContainer.appendChild(card);

        });

    }


    // ==================================================
    //                  UPDATE STATISTICS
    // ==================================================

    function updateStatistics() {

        const total = tasks.length;

        const completed = tasks.filter(

            task => task.completed

        ).length;

        const pending = total - completed;

        const todayString = getTodayString();

        const overdue = tasks.filter(function (task) {

            return (

                !task.completed &&

                task.date &&

                task.date < todayString

            );

        }).length;


        document.getElementById("total-count")
            .textContent = total;

        document.getElementById("completed-count")
            .textContent = completed;

        document.getElementById("pending-count")
            .textContent = pending;

        document.getElementById("overdue-count")
            .textContent = overdue;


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

                completed + " of " + total + " tasks completed.";

    }


    // ==================================================
    //                  TOAST NOTIFICATIONS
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

        toast.append(icon, text);

        container.appendChild(toast);

        setTimeout(function () {

            toast.remove();

        }, 3000);

    }


    // ==================================================
    //                  LOCAL STORAGE
    // ==================================================

    function saveTasks() {

        try {

            localStorage.setItem(

                STORAGE_KEY,

                JSON.stringify(tasks)

            );

            return true;

        } catch (error) {

            console.error("Error saving tasks:", error);

            return false;

        }

    }


    function loadTasks() {

        try {

            const savedTasks =
                localStorage.getItem(STORAGE_KEY);

            if (!savedTasks) {

                return [];

            }

            const parsedTasks = JSON.parse(savedTasks);

            if (!Array.isArray(parsedTasks)) {

                return [];

            }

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

            console.error("Error loading tasks:", error);

            return [];

        }

    }


    // ==================================================
    //                  REFRESH DASHBOARD
    // ==================================================

    function refreshDashboard(message) {

        const saved = saveTasks();

        renderTasks();

        updateStatistics();

        renderUpcomingTasks();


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
    //                  PHASE 08 FEATURES
    // ==================================================

    // Search, sorting and calendar are not implemented yet.

    const pendingControls = document.querySelectorAll(

        '.nav-link[data-view="calendar"], ' +

        "#search-task, " +

        "#sort-tasks, " +

        "#prev-month, " +

        "#next-month"

    );


    pendingControls.forEach(function (control) {

        control.disabled = true;

        control.title = "Available in Phase 08";

    });


    // ==================================================
    //                  INITIALIZE APPLICATION
    // ==================================================

    renderTasks();

    updateStatistics();

    renderUpcomingTasks();

    syncFilterTabs();

    console.log("Phase 07 successfully loaded!");

});