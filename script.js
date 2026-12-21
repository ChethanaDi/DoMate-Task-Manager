document.addEventListener("DOMContentLoaded", function () {

    console.log("DoMate successfully loaded!");


    // ================= CURRENT DATE =================

    const today = new Date();

    document.getElementById("current-date").textContent =
        today.toLocaleDateString("en-US", {

            weekday: "long",
            year: "numeric",
            month: "long",
            day: "numeric"

        });


    // ================= GREETING =================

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


    // ================= MOBILE SIDEBAR =================

    const sidebar = document.getElementById("sidebar");
    const menuToggle = document.getElementById("menu-toggle");

    menuToggle.setAttribute("aria-expanded", "false");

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

            sidebar.classList.remove("open");

            menuToggle.setAttribute("aria-expanded", "false");

        }

    });


    // ================= NEW TASK BUTTON =================

    document.getElementById("new-task-btn")
        .addEventListener("click", function () {

            document.getElementById("task-form-section")
                .scrollIntoView({
                    behavior: "smooth",
                    block: "start"
                });

            document.getElementById("task-title")
                .focus({ preventScroll: true });

        });


    // ================= FULL SCREEN =================

    const fullscreenBtn =
        document.getElementById("fullscreen-btn");

    const fullscreenIcon =
        document.getElementById("fullscreen-icon");

    if (fullscreenBtn && fullscreenIcon) {

        if (!document.fullscreenEnabled) {

            fullscreenBtn.disabled = true;
            fullscreenBtn.title = "Full screen unavailable";

        }

        fullscreenBtn.addEventListener("click", async function () {

            try {

                if (!document.fullscreenElement) {

                    await document.documentElement.requestFullscreen();

                } else {

                    await document.exitFullscreen();

                }

            } catch (error) {

                console.error(error);

                alert("Full screen mode is unavailable.");

            }

        });


        document.addEventListener("fullscreenchange", function () {

            const isFullscreen = Boolean(document.fullscreenElement);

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

            fullscreenBtn.setAttribute("aria-label", label);

        });

    }


    // ================= TEMPORARY FORM HANDLER =================

    document.getElementById("task-form")
        .addEventListener("submit", function (event) {

            event.preventDefault();

        });

});