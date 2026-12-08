(function () {
    const GA_ID = "G-99M4MNKX7D";
    const CONSENT_KEY = "nn-analytics-consent";

    window.dataLayer = window.dataLayer || [];
    function gtag() { window.dataLayer.push(arguments); }
    window.gtag = gtag;

    const stored = localStorage.getItem(CONSENT_KEY);
    gtag("consent", "default", {
        ad_storage: "denied",
        ad_user_data: "denied",
        ad_personalization: "denied",
        analytics_storage: stored === "granted" ? "granted" : "denied"
    });

    const script = document.createElement("script");
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${GA_ID}`;
    document.head.appendChild(script);

    gtag("js", new Date());
    gtag("config", GA_ID, { send_page_view: false });

    function sendPageView() {
        gtag("event", "page_view", {
            page_title: document.title,
            page_location: location.href
        });
    }

    // Project pages get their title from Drupal after load.
    const isProject = location.pathname.endsWith("detalleProyecto.html");
    if (isProject && /^Project\b/.test(document.title)) {
        let sent = false;
        const send = () => { if (!sent) { sent = true; observer.disconnect(); sendPageView(); } };
        const observer = new MutationObserver(() => { if (!/^Project\b/.test(document.title)) send(); });
        observer.observe(document.querySelector("title"), { childList: true });
        setTimeout(send, 5000);
    } else {
        sendPageView();
    }

    document.addEventListener("click", event => {
        const target = event.target.closest("a, button");
        if (!target) return;

        if (target.matches("[data-contact-modal-open]")) {
            gtag("event", "contact_open", { link_text: target.textContent.trim() });
        } else if (target.matches('a[href*="instagram.com"], a[href*="linkedin.com"]')) {
            gtag("event", "social_click", { link_url: target.href, link_text: target.textContent.trim() });
        } else if (target.matches('a[href*="detalleProyecto.html"]')) {
            const title = target.querySelector("h3")?.textContent.trim();
            gtag("event", "project_click", { project_title: title || target.href });
        }
    });

    function setConsent(value) {
        localStorage.setItem(CONSENT_KEY, value);
        gtag("consent", "update", { analytics_storage: value });
    }

    if (stored) return;

    function showBanner() {
        const banner = document.createElement("div");
        banner.className = "consent-banner";
        banner.setAttribute("role", "dialog");
        banner.setAttribute("aria-label", "Analytics cookies");
        banner.innerHTML =
            '<p>I use Google Analytics to understand how visitors use this site. Do you accept analytics cookies?</p>' +
            '<div class="consent-banner-actions">' +
            '<button type="button" data-consent="denied">Decline</button>' +
            '<button type="button" data-consent="granted">Accept</button>' +
            "</div>";
        banner.addEventListener("click", event => {
            const choice = event.target.closest("[data-consent]")?.dataset.consent;
            if (!choice) return;
            setConsent(choice);
            banner.remove();
        });
        document.body.appendChild(banner);
    }

    if (document.body) showBanner();
    else document.addEventListener("DOMContentLoaded", showBanner);
})();
