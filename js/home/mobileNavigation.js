export function initializeMobileNavigation() {
    const toggle = document.querySelector(".nav-toggle");
    const sideMenu = document.querySelector("#side-menu");
    const closeButton = document.querySelector("#close-menu");
    const pageContent = document.querySelector("#page-content");
    const pageViewport = document.querySelector(".page-viewport");
    const menuLinks = document.querySelectorAll(
        ".side-menu-links a, .side-menu-cta, .side-menu-socials a"
    );

    if (!toggle || !sideMenu || !closeButton || !pageContent) {
        return;
    }

    function animatePress(button) {
        button.classList.add("is-pressed");
        window.setTimeout(function () {
            button.classList.remove("is-pressed");
        }, 140);
    }

    function setOpen(isOpen) {
        const shouldRestoreFocus = !isOpen &&
            sideMenu.contains(document.activeElement);

        pageContent.inert = isOpen;
        pageContent.classList.toggle("menu-open", isOpen);
        pageViewport?.classList.toggle("menu-open", isOpen);
        sideMenu.classList.toggle("active", isOpen);
        sideMenu.inert = !isOpen;
        sideMenu.setAttribute("aria-hidden", String(!isOpen));
        toggle.setAttribute("aria-expanded", String(isOpen));
        toggle.setAttribute(
            "aria-label",
            isOpen ? "Close navigation" : "Open navigation"
        );

        if (isOpen) {
            closeButton.focus();
        } else if (shouldRestoreFocus) {
            toggle.focus();
        }
    }

    setOpen(false);

    toggle.addEventListener("click", function (event) {
        event.stopPropagation();
        animatePress(toggle);
        setOpen(toggle.getAttribute("aria-expanded") !== "true");
    });

    closeButton.addEventListener("click", function (event) {
        event.stopPropagation();
        animatePress(closeButton);
        setOpen(false);
    });

    menuLinks.forEach(function (link) {
        link.addEventListener("click", function () {
            setOpen(false);
        });
    });

    pageContent.addEventListener("click", function () {
        if (toggle.getAttribute("aria-expanded") === "true") {
            setOpen(false);
        }
    });

    document.addEventListener("keydown", function (event) {
        if (
            event.key === "Escape" &&
            toggle.getAttribute("aria-expanded") === "true"
        ) {
            setOpen(false);
            return;
        }

        if (
            event.key === "Tab" &&
            toggle.getAttribute("aria-expanded") === "true"
        ) {
            const focusable = Array.from(
                sideMenu.querySelectorAll("a[href], button:not([disabled])")
            );
            const first = focusable[0];
            const last = focusable[focusable.length - 1];

            if (event.shiftKey && document.activeElement === first) {
                event.preventDefault();
                last.focus();
            } else if (!event.shiftKey && document.activeElement === last) {
                event.preventDefault();
                first.focus();
            }
        }
    });

    window.matchMedia("(min-width: 1044px)").addEventListener(
        "change",
        function (event) {
            if (event.matches) {
                setOpen(false);
            }
        }
    );
}
