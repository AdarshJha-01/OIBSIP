
document.addEventListener("DOMContentLoaded", () => {

    // Select navigation links and homepage sections
    const navLinks = document.querySelectorAll(".nav-links a");
    const sections = document.querySelectorAll(
        "#home, #projects, #about"
    );

    // Smooth scrolling for navigation links
    navLinks.forEach(link => {
        link.addEventListener("click", event => {

            const targetId = link.getAttribute("href");
            const targetSection = document.querySelector(targetId);

            if (!targetSection) return;

            event.preventDefault();

            targetSection.scrollIntoView({
                behavior: "smooth",
                block: "start"
            });

            history.replaceState(null, "", targetId);

        });
    });

    // Highlight the currently active navigation link
    function updateActiveNavigation() {

        let currentSection = "home";

        const scrollPosition = window.scrollY + 150;

        sections.forEach(section => {

            if (scrollPosition >= section.offsetTop) {
                currentSection = section.id;
            }

        });

        navLinks.forEach(link => {

            const isActive =
                link.getAttribute("href") === `#${currentSection}`;

            link.classList.toggle("active", isActive);

        });

    }

    // Update navigation while scrolling
    window.addEventListener("scroll", updateActiveNavigation);

    // Update navigation on page load
    updateActiveNavigation();

    // Handle direct links and browser history
    window.addEventListener("hashchange", updateActiveNavigation);

});
