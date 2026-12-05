import { initializeMobileNavigation } from "../home/mobileNavigation.js?v=2";
import { initializeFlowerBurst } from "../components/flowerBurst.js";
import { initializeLogoCursor } from "../home/logoCursor.js";

initializeMobileNavigation();
initializeFlowerBurst();
initializeLogoCursor();

document.addEventListener("DOMContentLoaded", function () {

    // Elements
    const portfolio = document.querySelector(".portfolio");
    let projects = Array.from(document.querySelectorAll(".project-card"));
    const filterButtons = document.querySelectorAll(".filter-group .filter-btn");
    const moreButton = document.querySelector(".btn-more");
    const portfolioTitleText = document.querySelector(".portfolio-title-text");
    const introText = document.querySelector(".intro-text");
    const categorySection = document.querySelector(".category-section");
    const filterHeader = document.getElementById("filter-header");
    const orderBtn = document.getElementById("order-btn");
    const orderMenu = document.getElementById("order-menu");
    const dropdownItems = document.querySelectorAll(".dropdown-item");

    // Configuration
    const projectsPerPage = 6;
    let visibleProjects = projectsPerPage;
    const queryCategory = new URLSearchParams(window.location.search).get("category");
    const validCategories = ["3d", "commercial", "all"];
    const preferredCategory = queryCategory || sessionStorage.getItem("portfolio-category");
    const initialCategory = validCategories.includes(preferredCategory) ? preferredCategory : "all";
    let currentFilter = initialCategory;
    let currentSort = "recent";

    // Category data with descriptions
    const categories = {
        "3d": {
            title: "3D Illustration",
            description: "An exploration of three-dimensional worlds, modeling, texturing, and rendering where art takes on volume and depth."
        },
        "commercial": {
            title: "Commercial Visualizations",
            description: "Projects focused on product design, architecture, and commercial environments created to highlight brands and connect with audiences."
        },
        "all": {
            title: "All Categories",
            description: "A journey through my entire creative universe; a comprehensive look at all the works and visual worlds I have created."
        }
    };

    // Update category colors and content
    function updateCategory(categoryKey) {
        const category = categories[categoryKey];
        const pageUrl =
            `https://nathnatss.com/portfolio.html?category=${categoryKey}`;
        const pageTitle = `${category.title} — Nathnatss Portfolio`;

        // Update classes for color theming
        filterHeader.className = "button-group category-" + categoryKey;
        categorySection.className = "category-section category-" + categoryKey;

        // Update content
        portfolioTitleText.textContent = category.title;
        introText.textContent = category.description;
        document.title = pageTitle;
        document.getElementById("canonical-url").href = pageUrl;
        document.getElementById("meta-description").content = category.description;
        document.getElementById("og-title").content = pageTitle;
        document.getElementById("og-description").content = category.description;
        document.getElementById("og-url").content = pageUrl;
        document.getElementById("twitter-title").content = pageTitle;
        document.getElementById("twitter-description").content = category.description;

        const structuredData = document.getElementById("portfolio-structured-data");
        structuredData.textContent = JSON.stringify({
            "@context": "https://schema.org",
            "@type": "CollectionPage",
            name: `${category.title} — Nathnatss Portfolio`,
            description: category.description,
            url: pageUrl,
            inLanguage: "en",
            isPartOf: { "@id": "https://nathnatss.com/#website" },
            about: categoryKey === "all"
                ? ["3D illustration", "commercial visualization"]
                : [category.title]
        });

        // Update active button
        filterButtons.forEach(btn => {
            const isActive = btn.dataset.category === categoryKey;
            btn.classList.toggle("active", isActive);
            btn.setAttribute("aria-pressed", String(isActive));
        });

        filterHeader.classList.remove("category-entering");
        categorySection.classList.remove("category-entering");
        void filterHeader.offsetWidth;
        filterHeader.classList.add("category-entering");
        categorySection.classList.add("category-entering");
    }

    // Get category from project
    function getCategory(project) {
        const tag = project.querySelector(".category-tag");
        return tag ? tag.textContent.trim().toLowerCase() : "";
    }

    // Check if project matches filter
    function matchesFilter(project) {
        if (currentFilter === "all") {
            return true;
        }
        const category = getCategory(project);
        return category.includes(currentFilter);
    }

    // Sort projects
    function sortProjects() {
        if (!portfolio) return;

        const sortedProjects = [...projects];

        switch (currentSort) {
            case "recent":
                sortedProjects.sort((a, b) => {
                    const yearA = Number(a.querySelector(".project-year")?.textContent.trim()) || 0;
                    const yearB = Number(b.querySelector(".project-year")?.textContent.trim()) || 0;
                    return yearB - yearA;
                });
                break;
            case "oldest":
                sortedProjects.sort((a, b) => {
                    const yearA = Number(a.querySelector(".project-year")?.textContent.trim()) || 0;
                    const yearB = Number(b.querySelector(".project-year")?.textContent.trim()) || 0;
                    return yearA - yearB;
                });
                break;
            case "a-z":
                sortedProjects.sort((a, b) => {
                    const titleA = a.querySelector(".project-details h3")?.textContent.trim() || "";
                    const titleB = b.querySelector(".project-details h3")?.textContent.trim() || "";
                    return titleA.localeCompare(titleB);
                });
                break;
            case "z-a":
                sortedProjects.sort((a, b) => {
                    const titleA = a.querySelector(".project-details h3")?.textContent.trim() || "";
                    const titleB = b.querySelector(".project-details h3")?.textContent.trim() || "";
                    return titleB.localeCompare(titleA);
                });
                break;
        }

        sortedProjects.forEach(project => {
            portfolio.appendChild(project);
        });
    }

    // Display projects
    function displayProjects(newProjectsStart = 0) {
        const filteredProjects = Array.from(portfolio.querySelectorAll(".project-card")).filter(matchesFilter);

        filteredProjects.forEach((project, index) => {
            project.style.display = index < visibleProjects ? "" : "none";
        });

        projects.forEach(project => {
            if (!matchesFilter(project)) {
                project.style.display = "none";
            }
        });

        if (moreButton) {
            const hasMoreProjects = filteredProjects.length > visibleProjects;
            moreButton.style.display = hasMoreProjects ? "inline-block" : "none";
            moreButton.disabled = !hasMoreProjects;
            moreButton.parentElement.style.display = hasMoreProjects ? "" : "none";
        }

        if (newProjectsStart > 0) {
            filteredProjects.slice(newProjectsStart, visibleProjects).forEach(function (project, index) {
                project.classList.add("is-entering");
                project.style.animationDelay = `${index * 60}ms`;
            });
        } else {
            projects.forEach(function (project) {
                project.classList.remove("is-entering");
            });
            void portfolio.offsetWidth;
            let visibleIndex = 0;
            projects.forEach(function (project) {
                if (project.style.display !== "none") {
                    project.classList.add("is-entering");
                    project.style.animationDelay = `${visibleIndex * 60}ms`;
                    visibleIndex += 1;
                } else {
                    project.style.animationDelay = "0ms";
                }
            });
        }
    }

    // Handle filter button clicks
    filterButtons.forEach(button => {
        button.addEventListener("click", function () {
            const categoryKey = this.dataset.category;
            if (!categoryKey) return;

            currentFilter = categoryKey;
            visibleProjects = projectsPerPage;

            updateCategory(categoryKey);
            sortProjects();
            displayProjects();
            sessionStorage.setItem("portfolio-category", categoryKey);
        });
    });

    // Dropdown menu toggle
    function setDropdownOpen(isOpen) {
        orderMenu?.classList.toggle("show", isOpen);
        orderBtn?.classList.toggle("active", isOpen);
        orderBtn?.setAttribute("aria-expanded", String(isOpen));
    }

    orderBtn?.addEventListener("click", function (e) {
        e.stopPropagation();
        setDropdownOpen(orderBtn.getAttribute("aria-expanded") !== "true");
    });

    // Close dropdown when clicking outside
    document.addEventListener("click", function (event) {
        if (!event.target.closest(".dropdown-wrapper")) {
            setDropdownOpen(false);
        }
    });

    // Handle dropdown item selection
    dropdownItems.forEach(item => {
        item.addEventListener("click", function () {
            currentSort = this.dataset.sort;
            visibleProjects = projectsPerPage;

            // Update button text and keep the arrow
            const buttonText = this.textContent;
            orderBtn.textContent = buttonText;

            // Update selected state
            dropdownItems.forEach(i => {
                const isSelected = i === this;
                i.classList.toggle("selected", isSelected);
                i.setAttribute("aria-checked", String(isSelected));
            });
            this.classList.add("selected");

            // Update projects
            sortProjects();
            displayProjects();

            // Close dropdown
            setDropdownOpen(false);
            orderBtn.focus();
        });
    });

    orderMenu?.addEventListener("keydown", function (event) {
        const items = Array.from(dropdownItems);
        const currentIndex = items.indexOf(document.activeElement);
        let nextIndex;

        if (event.key === "ArrowDown") {
            nextIndex = (currentIndex + 1) % items.length;
        } else if (event.key === "ArrowUp") {
            nextIndex = (currentIndex - 1 + items.length) % items.length;
        } else if (event.key === "Home") {
            nextIndex = 0;
        } else if (event.key === "End") {
            nextIndex = items.length - 1;
        }

        if (nextIndex !== undefined) {
            event.preventDefault();
            items[nextIndex].focus();
            return;
        }

        if (event.key === "Escape") {
            event.preventDefault();
            setDropdownOpen(false);
            orderBtn.focus();
        }
    });

    orderBtn?.addEventListener("keydown", function (event) {
        if (event.key !== "ArrowDown" && event.key !== "ArrowUp") {
            if (event.key === "Escape") {
                setDropdownOpen(false);
            }
            return;
        }

        event.preventDefault();
        setDropdownOpen(true);
        const item = event.key === "ArrowUp"
            ? dropdownItems[dropdownItems.length - 1]
            : dropdownItems[0];
        item?.focus();
    });

    // Handle "More" button
    if (moreButton) {
        moreButton.addEventListener("click", function () {
            const previousVisibleProjects = visibleProjects;
            visibleProjects += 3;
            displayProjects(previousVisibleProjects);
        });
    }

    portfolio?.addEventListener("click", function (event) {
        if (event.target.closest(".project-card")) {
            sessionStorage.setItem("portfolio-scroll-y", String(window.scrollY));
            sessionStorage.setItem("portfolio-category", currentFilter);
        }
    });

    function refreshProjects() {
        projects = Array.from(portfolio.querySelectorAll(".project-card"));
        sortProjects();
        displayProjects();
    }

    document.addEventListener("portfolio:loaded", refreshProjects);

    // Initialize
    updateCategory(initialCategory);
    dropdownItems[0]?.classList.add("selected");
    sortProjects();
    displayProjects();
    if (portfolio?.dataset.loaded === "true") refreshProjects();

    const restoredScroll = Number(sessionStorage.getItem("portfolio-scroll-y"));
    if (Number.isFinite(restoredScroll) && restoredScroll > 0) {
        window.requestAnimationFrame(function () {
            window.scrollTo({ top: restoredScroll, behavior: "auto" });
        });
    }

});
