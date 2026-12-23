document.addEventListener("DOMContentLoaded", function () {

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

    let searchQuery = "";

    let currentSort = "newest";

    let selectedDate = "";


    // ==================================================
    //                  CALENDAR VARIABLES
    // ==================================================

    const now = new Date();

    let calendarMonth = now.getMonth();

    let calendarYear = now.getFullYear();


    // ==================================================
    //                  HTML ELEMENTS
    // ==================================================

    const $ = id => document.getElementById(id);

    const taskForm = $("task-form");
    const taskList = $("task-list");
    const taskTemplate = $("task-card-template");

    const titleInput = $("task-title");
    const descriptionInput = $("task-description");
    const categoryInput = $("task-category");
    const priorityInput = $("task-priority");
    const dateInput = $("task-date");

    const editTaskId = $("edit-task-id");

    const submitTaskBtn = $("submit-task-btn");
    const cancelEditBtn = $("cancel-edit-btn");

    const formHeading = $("form-heading");

    const taskFormSection = $("task-form-section");
    const taskListSection = $("task-list-section");

    const priorityFilter = $("filter-priority");

    const searchInput = $("search-task");

    const sortSelect = $("sort-tasks");

    const pageTitle = $("page-title");

    const navLinks =
        document.querySelectorAll(".nav-link");

    const categoryLinks =
        document.querySelectorAll(".category-link");

    const filterButtons =
        document.querySelectorAll(".filter-btn");


    // Calendar elements

    const calendarDays = $("calendar-days");

    const calendarMonthLabel = $("calendar-month");

    const prevMonthBtn = $("prev-month");

    const nextMonthBtn = $("next-month");

    const calendarSelection = $("calendar-selection");

    const selectedDateText = $("selected-date-text");

    const clearDateFilterBtn = $("clear-date-filter");


    // ==================================================
    //                  DATE AND GREETING
    // ==================================================

    function updateDateAndGreeting() {

        const today = new Date();

        $("current-date").textContent =
            today.toLocaleDateString("en-US", {

                weekday: "long",
                year: "numeric",
                month: "long",
                day: "numeric"

            });

        const hour = today.getHours();

        if (hour < 12) {

            $("greeting").textContent =
                "Good morning! Let's make today productive.";

        } else if (hour < 18) {

            $("greeting").textContent =
                "Good afternoon! Keep moving forward.";

        } else {

            $("greeting").textContent =
                "Good evening! Finish your day strong.";

        }

    }


    // ==================================================
//              PHASE 10: MOBILE NAVIGATION
// ==================================================

const sidebar = $("sidebar");

const menuToggle = $("menu-toggle");

const sidebarClose = $("sidebar-close");

const sidebarOverlay = $("sidebar-overlay");

const mobileScreen =
    window.matchMedia("(max-width: 768px)");


// ================= OPEN SIDEBAR =================

function openSidebar() {

    if (!mobileScreen.matches) {

        return;

    }

    sidebar.inert = false;

    sidebar.classList.add("open");

    sidebarOverlay.hidden = false;

    document.body.classList.add("mobile-menu-open");

    menuToggle.setAttribute("aria-expanded", "true");

    sidebarClose.focus();

}


// ================= CLOSE SIDEBAR =================

function closeSidebar(restoreFocus = false) {

    sidebar.classList.remove("open");

    sidebarOverlay.hidden = true;

    document.body.classList.remove("mobile-menu-open");

    menuToggle.setAttribute("aria-expanded", "false");


    if (

        mobileScreen.matches &&

        (

            restoreFocus ||

            sidebar.contains(document.activeElement)

        )

    ) {

        menuToggle.focus();

    }

    sidebar.inert = mobileScreen.matches;

}


// ================= TOGGLE MOBILE MENU =================

menuToggle.addEventListener("click", function () {

    if (sidebar.classList.contains("open")) {

        closeSidebar(true);

    } else {

        openSidebar();

    }

});


// ================= CLOSE BUTTON =================

sidebarClose.addEventListener("click", function () {

    closeSidebar(true);

});


// ================= CLICK OUTSIDE MENU =================

sidebarOverlay.addEventListener("click", function () {

    closeSidebar(true);

});


// ================= ESCAPE KEY =================

document.addEventListener("keydown", function (event) {

    if (

        event.key === "Escape" &&

        sidebar.classList.contains("open")

    ) {

        closeSidebar(true);

    }

});


// ================= RESPONSIVE SCREEN CHANGE =================

function syncSidebarLayout() {

    closeSidebar();

    sidebar.inert = mobileScreen.matches;

}


mobileScreen.addEventListener(

    "change",

    syncSidebarLayout

);


// Initialize mobile sidebar

syncSidebarLayout();

    
    // ==================================================
    //                  NEW TASK BUTTON
    // ==================================================

    $("new-task-btn").addEventListener("click", function () {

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

    const fullscreenBtn = $("fullscreen-btn");

    const fullscreenIcon = $("fullscreen-icon");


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
                "fa-expand", !isFullscreen
            );

            fullscreenIcon.classList.toggle(
                "fa-compress", isFullscreen
            );

            fullscreenBtn.classList.toggle(
                "active", isFullscreen
            );

            const label = isFullscreen

                ? "Exit Full Screen"

                : "Enter Full Screen";

            fullscreenBtn.title = label;

            fullscreenBtn.setAttribute(
                "aria-label", label
            );

        });

    }


    // ==================================================
    //                  ADD OR UPDATE TASK
    // ==================================================

    taskForm.addEventListener("submit", function (event) {

        event.preventDefault();

        const title = titleInput.value.trim();

        const description =
            descriptionInput.value.trim();

        const category = categoryInput.value;

        const priority = priorityInput.value;

        const date = dateInput.value;

        const editingId = editTaskId.value;


        // Validate task title

        if (!title) {

            showToast(
                "Please enter a task title.",
                "error"
            );

            titleInput.focus();

            return;

        }

        let message;


        // ================= EDIT EXISTING TASK =================

        if (editingId !== "") {

            const task = tasks.find(

                item => String(item.id) === editingId

            );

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


        // ================= ADD NEW TASK =================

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

            while (tasks.some(

                item => item.id === newTask.id

            )) {

                newTask.id++;

            }

            tasks.unshift(newTask);

            message = "Task added successfully!";

        }


        resetFilters();

        refreshDashboard(message);

        resetTaskForm();

        scrollToTasks();

    });


    // ==================================================
    //             FILTER, SEARCH AND SORT TASKS
    // ==================================================

    function getFilteredTasks() {

        const todayString = getTodayString();


        // ================= FILTER =================

        const filtered = tasks.filter(function (task) {


            // Pending tasks

            if (

                currentStatus === "pending" &&

                task.completed

            ) {

                return false;

            }


            // Completed tasks

            if (

                currentStatus === "completed" &&

                !task.completed

            ) {

                return false;

            }


            // Overdue tasks

            if (

                currentStatus === "overdue" &&

                (

                    task.completed ||

                    !task.date ||

                    task.date >= todayString

                )

            ) {

                return false;

            }


            // Category

            if (

                currentCategory !== "all" &&

                task.category !== currentCategory

            ) {

                return false;

            }


            // Priority

            if (

                currentPriority !== "all" &&

                task.priority !== currentPriority

            ) {

                return false;

            }


            // Selected calendar date

            if (

                selectedDate &&

                task.date !== selectedDate

            ) {

                return false;

            }


            // ================= LIVE SEARCH =================

            const searchableText = (

                task.title + " " +

                task.description + " " +

                task.category + " " +

                task.priority

            ).toLowerCase();


            if (!searchableText.includes(searchQuery)) {

                return false;

            }

            return true;

        });


        // ================= SORTING =================

        const priorityOrder = {

            High: 1,

            Medium: 2,

            Low: 3

        };


        filtered.sort(function (a, b) {

            // Newest tasks first

            if (currentSort === "newest") {

                return b.id - a.id;

            }


            // Oldest tasks first

            if (currentSort === "oldest") {

                return a.id - b.id;

            }


            // Nearest due date first

            if (currentSort === "deadline") {

                if (!a.date && !b.date) {

                    return b.id - a.id;

                }

                if (!a.date) return 1;

                if (!b.date) return -1;

                return a.date.localeCompare(b.date)

                    || b.id - a.id;

            }


            // Highest priority first

            if (currentSort === "priority") {

                return priorityOrder[a.priority]

                    - priorityOrder[b.priority]

                    || b.id - a.id;

            }

            return 0;

        });

        return filtered;

    }


    // ==================================================
    //                  LIVE SEARCH
    // ==================================================

    searchInput.addEventListener("input", function () {

        searchQuery =
            searchInput.value.trim().toLowerCase();

        renderTasks();

    });


    // ==================================================
    //                  TASK SORTING
    // ==================================================

    sortSelect.addEventListener("change", function () {

        currentSort = sortSelect.value;

        renderTasks();

    });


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

                : "Try changing your search or filters.";

            taskList.innerHTML = `

                <div class="empty-state">

                    <i class="fa-solid fa-clipboard-list"></i>

                    <h3>${heading}</h3>

                    <p>${message}</p>

                </div>

            `;

            return;

        }


        filteredTasks.forEach(function (task) {

            const card =
                taskTemplate.content.cloneNode(true);

            const taskCard =
                card.querySelector(".task-card");

            taskCard.dataset.id = task.id;

            taskCard.classList.add(

                "priority-" + task.priority.toLowerCase()

            );


            // Title

            card.querySelector(".task-title")
                .textContent = task.title;


            // Description

            const description =
                card.querySelector(".task-description");

            description.textContent = task.description;

            description.hidden = !task.description;


            // ================= CATEGORY =================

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

                (categoryIcons[task.category]

                    || "fa-layer-group");


            // ================= PRIORITY =================

            card.querySelector(".task-priority")
                .classList.add(

                    task.priority.toLowerCase()

                );

            card.querySelector(".priority-text")
                .textContent = task.priority + " Priority";


            // ================= DEADLINE =================

            const deadlineBadge =
                card.querySelector(".task-deadline");

            const deadlineText =
                card.querySelector(".deadline-text");

            const todayString = getTodayString();

            deadlineText.textContent =
                formatDate(task.date);


            if (task.completed) {

                taskCard.classList.add("completed");

                deadlineBadge.classList.add("finished");

            } else if (

                task.date &&

                task.date < todayString

            ) {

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


            // ================= EDIT TASK =================

            const editButton =
                card.querySelector(".edit-task-btn");

            editButton.disabled = false;

            editButton.addEventListener("click", function () {

                editTask(task.id);

            });


            // ================= DELETE TASK =================

            const deleteButton =
                card.querySelector(".delete-task-btn");

            deleteButton.disabled = false;

            deleteButton.addEventListener("click", function () {

                deleteTask(task.id);

            });


            // Add card

            taskList.appendChild(card);

        });

    }


    // ==================================================
    //                  SIDEBAR NAVIGATION
    // ==================================================

    navLinks.forEach(function (button) {

        button.addEventListener("click", function () {

            const view = button.dataset.view;

            resetFilters();

            clearActiveNavigation();

            button.classList.add("active");


            // ================= CALENDAR VIEW =================

            if (view === "calendar") {

                pageTitle.textContent = "Calendar";

                renderTasks();

                renderCalendar();

                closeSidebar();

                $("calendar-section").scrollIntoView({

                    behavior: "smooth",

                    block: "start"

                });

                return;

            }


            // ================= TASK FILTERS =================

            currentStatus = view === "dashboard"

                ? "all"

                : view;


            const titles = {

                dashboard: "My Dashboard",

                all: "All Tasks",

                pending: "Pending Tasks",

                completed: "Completed Tasks",

                overdue: "Overdue Tasks"

            };

            pageTitle.textContent = titles[view];

            syncFilterTabs();

            renderTasks();

            renderCalendar();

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

            resetFilters();

            currentCategory = button.dataset.category;

            clearActiveNavigation();

            button.classList.add("active");

            pageTitle.textContent =
                currentCategory + " Tasks";

            syncFilterTabs();

            renderTasks();

            renderCalendar();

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


            if (selectedDate) {

                document.querySelector(
                    '.nav-link[data-view="calendar"]'
                ).classList.add("active");

                pageTitle.textContent =

                    "Tasks for " + formatDate(selectedDate);

            } else if (currentCategory !== "all") {

                const activeCategory =
                    document.querySelector(

                        `.category-link[data-category="${currentCategory}"]`

                    );

                if (activeCategory) {

                    activeCategory.classList.add("active");

                }

                pageTitle.textContent =

                    currentCategory + " Tasks";

            } else {

                const activeNav =
                    document.querySelector(

                        `.nav-link[data-view="${currentStatus}"]`

                    );

                if (activeNav) {

                    activeNav.classList.add("active");

                }

                const titles = {

                    all: "All Tasks",

                    pending: "Pending Tasks",

                    completed: "Completed Tasks"

                };

                pageTitle.textContent =
                    titles[currentStatus];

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
    //                  FILTER HELPERS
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

        searchQuery = "";

        selectedDate = "";

        priorityFilter.value = "all";

        searchInput.value = "";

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

        const task = tasks.find(

            item => item.id === id

        );

        if (!task) return;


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

        const task = tasks.find(

            item => item.id === id

        );

        if (!task) return;


        const confirmed = confirm(

            'Are you sure you want to delete "' +

            task.title + '"?'

        );

        if (!confirmed) return;


        tasks = tasks.filter(

            item => item.id !== id

        );

        if (editTaskId.value === String(id)) {

            resetTaskForm();

        }

        refreshDashboard("Task deleted successfully!");

    }


    // ==================================================
    //                  COMPLETE TASK
    // ==================================================

    function toggleTaskCompletion(id) {

        const task = tasks.find(

            item => item.id === id

        );

        if (!task) return;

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
    //                  DATE HELPERS
    // ==================================================

    function toDateString(date) {

        return date.getFullYear() + "-" +

            String(date.getMonth() + 1).padStart(2, "0") +

            "-" +

            String(date.getDate()).padStart(2, "0");

    }


    function getTodayString() {

        return toDateString(new Date());

    }


    function formatDate(dateString) {

        if (!dateString) {

            return "No deadline";

        }

        const date =
            new Date(dateString + "T00:00:00");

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

        const today = new Date();

        const current = Date.UTC(

            today.getFullYear(),

            today.getMonth(),

            today.getDate()

        );

        return Math.round(

            (target - current) / 86400000

        );

    }


    // ==================================================
    //            PHASE 08: INTERACTIVE CALENDAR
    // ==================================================

    function renderCalendar() {

        calendarDays.innerHTML = "";


        // Display current month and year

        const currentMonth = new Date(

            calendarYear,

            calendarMonth,

            1

        );

        calendarMonthLabel.textContent =

            currentMonth.toLocaleDateString("en-US", {

                month: "long",

                year: "numeric"

            });


        // First weekday of the month

        const firstDay = currentMonth.getDay();


        // Number of days in the month

        const daysInMonth = new Date(

            calendarYear,

            calendarMonth + 1,

            0

        ).getDate();


        const todayString = getTodayString();


        // Add empty cells

        for (let i = 0; i < firstDay; i++) {

            const emptyCell =
                document.createElement("div");

            emptyCell.className = "calendar-empty";

            emptyCell.setAttribute("aria-hidden", "true");

            calendarDays.appendChild(emptyCell);

        }


        // Generate calendar days

        for (let day = 1; day <= daysInMonth; day++) {

            const date = new Date(

                calendarYear,

                calendarMonth,

                day

            );

            const dateString = toDateString(date);


            const dayButton =
                document.createElement("button");

            dayButton.type = "button";

            dayButton.className = "calendar-day";

            dayButton.textContent = day;


            // Find tasks scheduled for this date

            const scheduledTasks = tasks.filter(

                task => task.date === dateString

            );


            if (dateString === todayString) {

                dayButton.classList.add("today");

                dayButton.setAttribute(
                    "aria-current", "date"
                );

            }


            if (dateString === selectedDate) {

                dayButton.classList.add("selected");

            }

            dayButton.setAttribute(

                "aria-pressed",

                String(dateString === selectedDate)

            );


            // Mark scheduled dates

            if (scheduledTasks.length > 0) {

                dayButton.classList.add("has-task");

            }


            const label = formatDate(dateString) +

                " - " +

                scheduledTasks.length +

                " scheduled tasks";

            dayButton.title = label;

            dayButton.setAttribute("aria-label", label);


            // Click a calendar date

            dayButton.addEventListener("click", function () {

                selectCalendarDate(dateString);

            });


            calendarDays.appendChild(dayButton);

        }


        // Display selected date information

        calendarSelection.hidden = !selectedDate;

        if (selectedDate) {

            const count = tasks.filter(

                task => task.date === selectedDate

            ).length;

            selectedDateText.textContent =

                formatDate(selectedDate) +

                " - " + count + " scheduled tasks";

        }

    }


    // ==================================================
    //                  SELECT CALENDAR DATE
    // ==================================================

    function selectCalendarDate(dateString) {

        resetFilters();

        selectedDate = dateString;

        pageTitle.textContent =

            "Tasks for " + formatDate(selectedDate);

        clearActiveNavigation();

        document.querySelector(

            '.nav-link[data-view="calendar"]'

        ).classList.add("active");

        syncFilterTabs();

        renderTasks();

        renderCalendar();

        scrollToTasks();

    }


    // ==================================================
    //                  PREVIOUS MONTH
    // ==================================================

    prevMonthBtn.addEventListener("click", function () {

        calendarMonth--;

        if (calendarMonth < 0) {

            calendarMonth = 11;

            calendarYear--;

        }

        renderCalendar();

    });


    // ==================================================
    //                  NEXT MONTH
    // ==================================================

    nextMonthBtn.addEventListener("click", function () {

        calendarMonth++;

        if (calendarMonth > 11) {

            calendarMonth = 0;

            calendarYear++;

        }

        renderCalendar();

    });


    // ==================================================
    //                  CLEAR DATE FILTER
    // ==================================================

    clearDateFilterBtn.addEventListener("click", function () {

        selectedDate = "";

        pageTitle.textContent = "All Tasks";

        clearActiveNavigation();

        document.querySelector(

            '.nav-link[data-view="all"]'

        ).classList.add("active");

        currentStatus = "all";

        syncFilterTabs();

        renderTasks();

        renderCalendar();

    });


    // ==================================================
    //                  UPCOMING DEADLINES
    // ==================================================

    function renderUpcomingTasks() {

        const container = $("upcoming-tasks");

        container.innerHTML = "";

        const todayString = getTodayString();

        const upcoming = tasks.filter(function (task) {

            return !task.completed &&

                task.date &&

                task.date >= todayString;

        });


        upcoming.sort(function (a, b) {

            return a.date.localeCompare(b.date);

        });


        if (upcoming.length === 0) {

            const message = document.createElement("p");

            message.textContent =

                "No upcoming deadlines.";

            container.appendChild(message);

            return;

        }


        upcoming.slice(0, 5).forEach(function (task) {

            const card = document.createElement("div");

            card.className = "upcoming-task";

            const date =
                new Date(task.date + "T00:00:00");

            const daysLeft = getDayDifference(task.date);


            // Date box

            const dateBox = document.createElement("div");

            dateBox.className = "upcoming-date";

            const day = document.createElement("strong");

            day.textContent = date.getDate();

            const month = document.createElement("span");

            month.textContent =

                date.toLocaleDateString("en-US", {

                    month: "short"

                });

            dateBox.append(day, month);


            // Task details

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

            container.appendChild(card);

        });

    }

    // ==================================================
//              PHASE 09: PRODUCTIVITY ANALYTICS
// ==================================================

function renderAnalytics() {


    // ==================================================
    //                  COMPLETION RATE
    // ==================================================

    const total = tasks.length;

    const completed = tasks.filter(

        task => task.completed

    ).length;


    const percentage = total === 0

        ? 0

        : Math.round((completed / total) * 100);


    // Update circular chart

    const completionChart =
        document.getElementById("completion-chart");

    completionChart.style.setProperty(

        "--completion",

        percentage + "%"

    );


    document.getElementById("completion-chart-value")
        .textContent = percentage + "%";


    document.getElementById("completion-chart-caption")
        .textContent =

        completed + " of " + total + " tasks completed";


    completionChart.setAttribute(

        "aria-valuenow",

        percentage

    );


    // ==================================================
    //                  CATEGORY DISTRIBUTION
    // ==================================================

    const categoryChart =
        document.getElementById("category-chart");

    categoryChart.innerHTML = "";


    const categories = [

        {

            name: "Education",

            color: "#38BDF8",

            icon: "fa-graduation-cap"

        },

        {

            name: "Work",

            color: "#00D9A5",

            icon: "fa-briefcase"

        },

        {

            name: "Personal",

            color: "#FFB547",

            icon: "fa-user"

        },

        {

            name: "Other",

            color: "#FF647C",

            icon: "fa-layer-group"

        }

    ];


    categories.forEach(function (category) {


        // Count tasks in this category

        const count = tasks.filter(

            task => task.category === category.name

        ).length;


        // Calculate percentage

        const categoryPercentage = total === 0

            ? 0

            : (count / total) * 100;


        // Create category container

        const item = document.createElement("div");

        item.className = "category-chart-item";


        // Category header

        const header = document.createElement("div");

        header.className = "category-chart-header";


        // Category name

        const name = document.createElement("span");

        name.className = "category-chart-name";


        // Category icon

        const icon = document.createElement("i");

        icon.className = "fa-solid " + category.icon;

        icon.style.color = category.color;


        const nameText = document.createElement("span");

        nameText.textContent = category.name;

        name.append(icon, nameText);


        // Category count

        const countText = document.createElement("span");

        countText.className = "category-chart-count";

        countText.style.color = category.color;

        countText.textContent = count;


        header.append(name, countText);


        // Progress bar track

        const track = document.createElement("div");

        track.className = "category-bar-track";


        // Progress bar fill

        const fill = document.createElement("div");

        fill.className = "category-bar-fill";

        fill.style.width = categoryPercentage + "%";

        fill.style.backgroundColor = category.color;


        track.appendChild(fill);

        item.append(header, track);

        categoryChart.appendChild(item);

    });


    // ==================================================
    //                  PRIORITY DISTRIBUTION
    // ==================================================

    const highCount = tasks.filter(

        task => task.priority === "High"

    ).length;


    const mediumCount = tasks.filter(

        task => task.priority === "Medium"

    ).length;


    const lowCount = tasks.filter(

        task => task.priority === "Low"

    ).length;


    document.getElementById("high-priority-count")
        .textContent = highCount;

    document.getElementById("medium-priority-count")
        .textContent = mediumCount;

    document.getElementById("low-priority-count")
        .textContent = lowCount;


    // Calculate percentages

    const highPercentage = total === 0

        ? 0

        : (highCount / total) * 100;


    const mediumPercentage = total === 0

        ? 0

        : (mediumCount / total) * 100;


    const lowPercentage = total === 0

        ? 0

        : (lowCount / total) * 100;


    // Update distribution chart

    document.getElementById("high-segment")
        .style.width = highPercentage + "%";


    document.getElementById("medium-segment")
        .style.width = mediumPercentage + "%";


    document.getElementById("low-segment")
        .style.width = lowPercentage + "%";


    // ==================================================
    //                  TASKS DUE TODAY
    // ==================================================

    const todayString = getTodayString();


    const dueToday = tasks.filter(function (task) {

        return !task.completed &&

            task.date === todayString;

    }).length;


    document.getElementById("due-today-count")
        .textContent = dueToday;


    // ==================================================
    //                  TASKS DUE THIS WEEK
    // ==================================================

    const today = new Date();


    // Calculate the end of the current week (Sunday)

    const daysUntilSunday =

        (7 - today.getDay()) % 7;


    const weekEnd = new Date(

        today.getFullYear(),

        today.getMonth(),

        today.getDate() + daysUntilSunday

    );


    const weekEndString = toDateString(weekEnd);


    // Count unfinished tasks due today through Sunday

    const dueThisWeek = tasks.filter(function (task) {

        return !task.completed &&

            task.date &&

            task.date >= todayString &&

            task.date <= weekEndString;

    }).length;


    document.getElementById("due-week-count")
        .textContent = dueThisWeek;


    // ==================================================
    //                  MOTIVATIONAL MESSAGE
    // ==================================================

    const motivationHeading =
        document.querySelector(".motivation-card h3");

    const motivationText =
        document.querySelector(".motivation-card p");


    if (total === 0) {

        motivationHeading.textContent =

            "Ready to Get Started?";

        motivationText.textContent =

            "Create your first task and begin your productive journey.";

    } else if (percentage === 100) {

        motivationHeading.textContent =

            "Outstanding Work!";

        motivationText.textContent =

            "You completed all your tasks. Take a moment to celebrate!";

    } else if (percentage >= 75) {

        motivationHeading.textContent =

            "Amazing Progress!";

        motivationText.textContent =

            "You are getting closer to completing all your tasks.";

    } else if (percentage >= 50) {

        motivationHeading.textContent =

            "Great Progress!";

        motivationText.textContent =

            "You have completed more of your tasks. Keep going!";

    } else if (percentage >= 25) {

        motivationHeading.textContent =

            "Keep Moving Forward!";

        motivationText.textContent =

            "Every completed task brings you closer to your goals.";

    } else {

        motivationHeading.textContent =

            "Every Task Counts!";

        motivationText.textContent =

            "Stay focused and take one task at a time.";

    }

}


    // ==================================================
    //                  DASHBOARD STATISTICS
    // ==================================================

    function updateStatistics() {

        const total = tasks.length;

        const completed = tasks.filter(

            task => task.completed

        ).length;

        const pending = total - completed;

        const overdue = tasks.filter(function (task) {

            return !task.completed &&

                task.date &&

                task.date < getTodayString();

        }).length;


        $("total-count").textContent = total;

        $("completed-count").textContent = completed;

        $("pending-count").textContent = pending;

        $("overdue-count").textContent = overdue;


        const percentage = total === 0

            ? 0

            : Math.round((completed / total) * 100);


        $("progress-percentage").textContent =

            percentage + "%";


        $("progress-fill").style.width =

            percentage + "%";


        document.querySelector(".progress-track")
            .setAttribute("aria-valuenow", percentage);


       $("progress-message").textContent =

    completed +

    " of " +

    total +

    " tasks completed.";


// Update productivity analytics

renderAnalytics();

}


    // ==================================================
    //                  TOAST NOTIFICATIONS
    // ==================================================

    function showToast(message, type = "success") {

        const container = $("toast-container");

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
    //                  SAVE TASKS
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


    // ==================================================
    //                  LOAD TASKS
    // ==================================================

    function loadTasks() {

        try {

            const savedTasks =
                localStorage.getItem(STORAGE_KEY);

            if (!savedTasks) return [];

            const parsedTasks = JSON.parse(savedTasks);

            if (!Array.isArray(parsedTasks)) return [];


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

        renderCalendar();


        if (saved) {

            showToast(message);

        } else {

            showToast(

                "Task changed, but could not be saved.",

                "error"

            );

        }

    }


    // ==================================================
    //                  INITIALIZE APPLICATION
    // ==================================================

    updateDateAndGreeting();

    renderTasks();

    updateStatistics();

    renderUpcomingTasks();

    renderCalendar();

    syncFilterTabs();

   
});