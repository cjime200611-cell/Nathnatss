const FORMSPREE_URL = "https://formspree.io/f/xnpvayln";
// Solo la clave de sitio (pública); la clave secreta vive en el panel de Formspree.
const RECAPTCHA_SITE_KEY = "6LfIkz8uAAAAAPBNlfLgGorV9FY4-1GorzG6GQYM";

let recaptchaPromise;

// form.html se inyecta en un <dialog>, así que el script de reCAPTCHA se carga bajo demanda.
function loadRecaptcha() {
    if (!recaptchaPromise) {
        recaptchaPromise = new Promise(function (resolve, reject) {
            const script = document.createElement("script");
            script.src = "https://www.google.com/recaptcha/api.js?render=" + RECAPTCHA_SITE_KEY;
            script.onload = resolve;
            script.onerror = function () {
                recaptchaPromise = undefined;
                reject(new Error("reCAPTCHA failed to load"));
            };
            document.head.appendChild(script);
        });
    }
    return recaptchaPromise;
}

async function getRecaptchaToken() {
    await loadRecaptcha();
    await new Promise(function (resolve) {
        grecaptcha.ready(resolve);
    });
    return grecaptcha.execute(RECAPTCHA_SITE_KEY, { action: "submit" });
}

export function resetContactForm(dialog) {
    const form = dialog.querySelector("#formulario");
    const confirmation = dialog.querySelector("#mensaje-exito");
    const status = dialog.querySelector("#form-status");

    form.reset();
    form.hidden = false;
    form.classList.remove("is-leaving");
    confirmation.hidden = true;
    confirmation.classList.remove("mostrar");

    dialog.querySelectorAll(".error").forEach(function (error) {
        error.textContent = "";
    });
    dialog.querySelectorAll("[aria-invalid]").forEach(function (field) {
        field.removeAttribute("aria-invalid");
    });
    status.hidden = true;
    status.textContent = "";
}

export function initializeContactForm(dialog) {
    const form = dialog.querySelector("#formulario");
    const confirmation = dialog.querySelector("#mensaje-exito");
    const status = dialog.querySelector("#form-status");
    // Los inputs se buscan en el HTML por su id; cada error apunta al mensaje asociado.
    const fields = [
        {
            // Campo de nombre: <input id="nombre">.
            input: dialog.querySelector("#nombre"),
            error: dialog.querySelector("#error-nombre"),
            message: "Please enter your name",
            isValid: function (value) {
                return value.length > 0;
            }
        },
        {
            // Campo de correo electrónico: <input id="email">.
            input: dialog.querySelector("#email"),
            error: dialog.querySelector("#error-email"),
            message: "Please enter a valid email",
            isValid: function (value) {
                return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
            }
        },
        {
            // Campo de teléfono: <input id="telefono">.
            input: dialog.querySelector("#telefono"),
            error: dialog.querySelector("#error-telefono"),
            message: "Please enter a valid phone number",
            isValid: function (value) {
                return /^[0-9+\-\s()]{8,20}$/.test(value) && /\d/.test(value);
            }
        },
        {
            // Selector de servicio: <select id="servicio">.
            input: dialog.querySelector("#servicio"),
            error: dialog.querySelector("#error-servicio"),
            message: "Please select a service",
            isValid: function (value) {
                return value.length > 0;
            }
        },
        {
            // Campo de mensaje: <textarea id="mensaje">.
            input: dialog.querySelector("#mensaje"),
            error: dialog.querySelector("#error-mensaje"),
            message: "Please describe your project",
            isValid: function (value) {
                return value.length > 0;
            }
        }
    ];

    form.addEventListener("submit", function (event) {
        event.preventDefault();

        let isValid = true;

        fields.forEach(function (field) {
            const value = field.input.value.trim();
            const fieldIsValid = field.isValid(value);

            field.error.textContent = fieldIsValid ? "" : field.message;
            field.input.setAttribute("aria-invalid", String(!fieldIsValid));
            isValid = isValid && fieldIsValid;
        });

        if (!isValid) {
            const firstInvalidField = fields.find(function (field) {
                return field.input.getAttribute("aria-invalid") === "true";
            });
            firstInvalidField.input.focus();
            return;
        }

        sendForm();
    });

    async function sendForm() {
        const button = form.querySelector(".boton");
        const originalText = button.textContent;
        button.disabled = true;
        button.textContent = "Sending...";
        status.hidden = true;
        status.textContent = "";

        try {
            const data = new FormData(form);
            data.append("g-recaptcha-response", await getRecaptchaToken());

            const response = await fetch(FORMSPREE_URL, {
                method: "POST",
                body: data,
                headers: { Accept: "application/json" }
            });

            if (!response.ok) {
                throw new Error("Formspree responded with " + response.status);
            }

            form.classList.add("is-leaving");
        } catch (error) {
            console.error(error);
            status.textContent =
                "There was a problem sending your message. Please try again later.";
            status.hidden = false;
            status.focus();
        } finally {
            button.disabled = false;
            button.textContent = originalText;
        }
    }

    form.addEventListener("animationend", function (event) {
        if (event.target !== form || event.animationName !== "contact-form-exit" || !form.classList.contains("is-leaving") || !dialog.open) {
            return;
        }

        form.reset();
        form.hidden = true;
        form.classList.remove("is-leaving");
        confirmation.hidden = false;
        confirmation.classList.add("mostrar");
        confirmation.focus();
    });
}
