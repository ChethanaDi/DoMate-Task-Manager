document.addEventListener("DOMContentLoaded", function () {

    console.log("DoMate dashboard loaded successfully!");

    // Display current date

    const currentDate = document.getElementById("current-date");

    const today = new Date();

    const dateOptions = {
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric"
    };

    currentDate.textContent = today.toLocaleDateString(
        "en-US",
        dateOptions
    );

    // Display greeting based on the time

    const hour = today.getHours();

    const greeting = document.getElementById("greeting");

    if (hour < 12) {
        greeting.textContent = "Good morning! Let's make today productive.";
    } else if (hour < 18) {
        greeting.textContent = "Good afternoon! Keep moving forward.";
    } else {
        greeting.textContent = "Good evening! Finish your day strong.";
    }

    // Prevent form submission during HTML development

    document.getElementById("task-form")
        .addEventListener("submit", function (event) {

            event.preventDefault();

        });

});

// close mobile sidebar when clicking outside
document.addEventListener("click", function (event) {
    if(
       window.innerWidth <= 768 &&
        !sidebar.contains(event.target) &&
        !menuToggle.contains(event.target)
    ) sidebar.classList.remove("open");
        menuToggle.setAttribute("aria-expanded", "false");
    }

});

//new task button

const newTaskButton = document.getElementById("new-task-btn");

newTaskButton.addEventListener("click", function () {

    document.getElementById("task-form-section")
        .scrollIntoView({
            behavior: "smooth",
            block: "start"
        });

    document.getElementById("task-title")
        .focus({ preventScroll: true });

});