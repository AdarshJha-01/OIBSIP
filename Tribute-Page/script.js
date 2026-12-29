
document.addEventListener("DOMContentLoaded", () => {

    const navLinks = document.querySelectorAll(".nav-link");
    const sections = document.querySelectorAll("main section[id]");
    const navbar = document.querySelector(".navbar");

    let scrollFrame = null;
    let clickedSection = null;
    let clickTimer = null;

    // --------------------------------
    // SET ACTIVE NAVBAR LINK
    // --------------------------------

    function setActiveLink(sectionId) {

        navLinks.forEach(link => {

            const isActive =
                link.getAttribute("href") === `#${sectionId}`;

            link.classList.toggle("active", isActive);

            if (isActive) {
                link.setAttribute("aria-current", "location");
            } else {
                link.removeAttribute("aria-current");
            }

        });

    }

    // --------------------------------
    // DETECT CURRENT SECTION
    // --------------------------------

    function detectCurrentSection() {

        const navbarHeight = navbar.offsetHeight;

        // Position just below the navbar
        const activationPoint = navbarHeight + 100;

        let currentSection = sections[0]?.id;

        sections.forEach(section => {

            const sectionTop =
                section.getBoundingClientRect().top;

            if (sectionTop <= activationPoint) {
                currentSection = section.id;
            }

        });

        // Activate the last section at the bottom of the page
        const isAtBottom =
            window.innerHeight + window.scrollY >=
            document.documentElement.scrollHeight - 5;

        if (isAtBottom && sections.length > 0) {
            currentSection = sections[sections.length - 1].id;
        }

        return currentSection;
    }

    // --------------------------------
    // UPDATE NAVBAR DURING SCROLL
    // --------------------------------

    function updateNavbar() {

        const currentSection = detectCurrentSection();

        setActiveLink(currentSection);

    }

    // --------------------------------
    // OPTIMISED SCROLL EVENT
    // --------------------------------

    window.addEventListener("scroll", () => {

        if (scrollFrame !== null) {
            return;
        }

        scrollFrame = requestAnimationFrame(() => {

            updateNavbar();

            scrollFrame = null;

        });

    }, { passive: true });

    // --------------------------------
    // NAVBAR CLICK FUNCTIONALITY
    // --------------------------------

    navLinks.forEach(link => {

        link.addEventListener("click", event => {

            event.preventDefault();

            const targetId =
                link.getAttribute("href").substring(1);

            const targetSection =
                document.getElementById(targetId);

            if (!targetSection) {
                return;
            }

            // Highlight the clicked button immediately
            clickedSection = targetId;

            setActiveLink(targetId);

            // Clear any previous click timer
            clearTimeout(clickTimer);

            // Smoothly scroll to the selected section
            const navbarHeight = navbar.offsetHeight;

            const targetPosition =
                targetSection.getBoundingClientRect().top +
                window.scrollY -
                navbarHeight;

            window.scrollTo({
                top: targetPosition,
                behavior: "smooth"
            });

            // Update the URL without reloading
            history.replaceState(null, "", `#${targetId}`);

            // Release the clicked-section state after scrolling
            clickTimer = setTimeout(() => {

                clickedSection = null;

                updateNavbar();

            }, 1200);

        });

    });

    // --------------------------------
    // WINDOW RESIZE
    // --------------------------------

    window.addEventListener("resize", () => {

        updateNavbar();

    });

    // --------------------------------
    // BROWSER BACK / FORWARD
    // --------------------------------

    window.addEventListener("hashchange", () => {

        const targetId =
            window.location.hash.substring(1);

        if (document.getElementById(targetId)) {
            setActiveLink(targetId);
        }

    });

    // --------------------------------
    // INITIAL PAGE LOAD
    // --------------------------------

    function initialiseNavbar() {

        const initialHash =
            window.location.hash.substring(1);

        if (initialHash &&
            document.getElementById(initialHash)) {

            setActiveLink(initialHash);

        } else {

            updateNavbar();

        }

    }

    initialiseNavbar();

    window.addEventListener("load", updateNavbar);

});
