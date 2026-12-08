import { initializeMobileNavigation } from "../home/mobileNavigation.js?v=2";
import { initializeFlowerBurst } from "../components/flowerBurst.js";
import { initializeLogoCursor } from "../home/logoCursor.js";

initializeMobileNavigation();
initializeFlowerBurst();
initializeLogoCursor();

const backToGrid = document.querySelector(".back-to-grid");
const savedCategory = sessionStorage.getItem("portfolio-category");

if (backToGrid && savedCategory) {
    backToGrid.href = `portfolio.html?category=${encodeURIComponent(savedCategory)}`;
}

const projectRoot = document.getElementById("detalle-proyecto");
const status = document.getElementById("project-status");
const cmsOrigin = "https://nathnatss.com";

function relationItems(project, field, included) {
    const data = project.relationships?.[field]?.data;
    const references = Array.isArray(data) ? data : data ? [data] : [];

    return references.map(reference => {
        const resource = included.find(item =>
            item.id === reference.id && item.type === reference.type
        );

        return resource ? { resource, meta: reference.meta || {} } : null;
    }).filter(Boolean);
}

function imageItems(project, field, included) {
    return relationItems(project, field, included).map(({ resource, meta }) => {
        const path = resource.attributes?.uri?.url;
        if (!path) return null;

        try {
            const url = new URL(path, cmsOrigin);
            return url.origin === cmsOrigin && url.protocol === "https:"
                ? { src: url.href, alt: meta.alt || "" }
                : null;
        } catch {
            return null;
        }
    }).filter(Boolean);
}

function textValue(field) {
    if (typeof field === "string" || typeof field === "number") {
        return String(field).trim();
    }

    if (!field || typeof field !== "object") return "";

    const html = field.processed || field.value || "";
    return new DOMParser().parseFromString(html, "text/html").body.textContent.trim();
}

function setText(id, value) {
    const element = document.getElementById(id);
    const text = textValue(value);

    element.textContent = text;
    return Boolean(text);
}

function setMetadata(id, value) {
    const element = document.getElementById(id);

    if (element) {
        element.setAttribute("content", value);
    }
}

function metadataDescription(value) {
    const compact = value.replace(/\s+/g, " ").trim();
    return compact.length > 160
        ? `${compact.slice(0, 157).trimEnd()}...`
        : compact;
}

function setImages(id, images) {
    const container = document.getElementById(id);
    const sectionTitle =
        container.closest(".project-process > div")
            ?.querySelector(".project-process-title h2")
            ?.textContent.trim() || "Project process";
    const projectTitle =
        document.getElementById("proyecto-titulo")?.textContent.trim() ||
        "Project";
    const useFrame = container.classList.contains("project-process-img") ||
        (container.classList.contains("project-process-reference-img") && images.length === 1);

    container.replaceChildren(...images.map(image => {
        const element = document.createElement("img");
        element.src = image.src;
        element.alt = image.alt || `${sectionTitle} image for ${projectTitle}`;
        element.loading = "lazy";

        if (!useFrame) return element;

        const frame = document.createElement("div");
        frame.className = "project-image-frame";
        element.className = "project-image-frame__image";
        frame.append(element);
        return frame;
    }));
    container.hidden = images.length === 0;

    return images.length > 0;
}

function renderProcess(project, included, sectionClass, descriptionField, descriptionId, imageField, imageId) {
    const hasDescription = setText(descriptionId, project.attributes?.[descriptionField]);
    const hasImages = setImages(imageId, imageItems(project, imageField, included));

    document.querySelector(sectionClass).hidden = !hasDescription && !hasImages;
}

function programLogo(resource) {
    const html = resource.attributes?.description?.processed || resource.attributes?.description?.value || "";
    const src = new DOMParser().parseFromString(html, "text/html").querySelector("img")?.getAttribute("src");
    if (!src) return null;

    try {
        const url = new URL(src, cmsOrigin);
        return url.origin === cmsOrigin && url.protocol === "https:" ? url.href : null;
    } catch {
        return null;
    }
}

function renderPrograms(project, included) {
    const programs = relationItems(project, "field_programas_usados", included)
        .map(({ resource }) => ({ name: resource.attributes?.name, logo: programLogo(resource) }))
        .filter(program => program.name);
    const container = document.getElementById("proyecto-programas");

    container.replaceChildren(...programs.map(({ name, logo }) => {
        if (logo) {
            const image = document.createElement("img");
            image.src = logo;
            image.alt = name;
            return image;
        }

        const label = document.createElement("span");
        label.className = "program-name";
        label.textContent = name;
        return label;
    }));
    container.hidden = programs.length === 0;
    document.querySelector(".principal-info-description-title").hidden = programs.length === 0;
}
function renderProject(project, included) {
    const attributes = project.attributes || {};
    projectRoot.dataset.nid = attributes.drupal_internal__nid || "";

    const title = textValue(attributes.title) || "Untitled project";
    const description = (
        textValue(attributes.field_descripcion_extensa) ||
        "A selected creative project by Nathnatss."
    ).replace(/\s+/g, " ").trim();
    setText("proyecto-titulo", title);
    document.title = `${title} â€” Nathnatss`;
    setText("proyecto-descripcion-extensa", attributes.field_descripcion_extensa);
    setText("proyecto-cliente", attributes.field_cliente);
    setText("proyecto-anio", attributes.field_anio);

    const category = relationItems(project, "field_categoria", included)
        .map(({ resource }) => resource.attributes?.name)
        .filter(Boolean)
        .join(", ");
    setText("proyecto-categoria", category);

    const cover = imageItems(project, "field_portada_principal", included)[0] ||
        imageItems(project, "field_img_resultado_final", included)[0];
    const hero = document.getElementById("proyecto-portada");

    if (cover) {
        hero.src = cover.src;
        hero.alt = cover.alt || title;
    } else {
        hero.hidden = true;
    }

    const projectUrl =
        `https://nathnatss.com/detalleProyecto.html?id=${encodeURIComponent(project.id)}`;
    const projectImageUrl =
        cover?.src || "https://nathnatss.com/public/assets/home/homeHero.webp";
    const imageUrl =
        "https://nathnatss.com/public/assets/shared/logo.png";
    const pageTitle = `${title} â€” Nathnatss`;

    document.getElementById("canonical-url")?.setAttribute("href", projectUrl);
    const summary = metadataDescription(description);
    setMetadata("meta-description", summary);
    setMetadata("og-title", pageTitle);
    setMetadata("og-description", summary);
    setMetadata("og-url", projectUrl);
    setMetadata("og-image", imageUrl);
    setMetadata("twitter-title", pageTitle);
    setMetadata("twitter-description", summary);
    setMetadata("twitter-image", imageUrl);

    const year = textValue(attributes.field_anio);
    const structuredData = {
        "@context": "https://schema.org",
        "@type": "CreativeWork",
        name: title,
        description,
        image: projectImageUrl,
        url: projectUrl,
        inLanguage: "en",
        creator: {
            "@type": "Person",
            "@id": "https://nathnatss.com/#artist",
            name: "Nathnatss",
            url: "https://nathnatss.com/"
        }
    };

    if (/^\d{4}$/.test(year)) {
        structuredData.dateCreated = `${year}-01-01`;
    }
    if (category) {
        structuredData.about = category;
    }

    document.getElementById("project-structured-data").textContent =
        JSON.stringify(structuredData);

    renderPrograms(project, included);
    document.querySelector(".principal-info-card-service").hidden =
        !setText("proyecto-servicios", attributes.field_servicios_dados);

    renderProcess(project, included, ".project-process-reference", "field_desc_referencia", "proyecto-descripcion-referencia", "field_img_referencia", "proyecto-imagenes-referencia");
    renderProcess(project, included, ".project-process-sketches", "field_desc_bocetos", "proyecto-descripcion-bocetos", "field_img_bocetos", "proyecto-imagenes-bocetos");
    renderProcess(project, included, ".project-process-processes", "field_desc_procesos", "proyecto-descripcion-procesos", "field_img_procesos", "proyecto-imagenes-procesos");
    renderProcess(project, included, ".project-process-result", "field_desc_resultado_final", "proyecto-descripcion-resultado", "field_img_resultado_final", "proyecto-imagen-resultado");

    status.hidden = true;
    projectRoot.hidden = false;
}

async function loadProject() {
    const id = new URLSearchParams(location.search).get("id");

    if (!id || !/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(id)) {
        status.textContent = "Select a project from the portfolio to view its details.";
        return;
    }

    try {
        const response = await fetch(`proyectos.php?id=${encodeURIComponent(id)}`);
        const payload = await response.json();

        if (!response.ok) {
            throw new Error(payload.error || `HTTP ${response.status}`);
        }
        if (payload.data?.id !== id) {
            throw new Error("Project not found.");
        }

        renderProject(payload.data, payload.included || []);
    } catch (error) {
        console.error("Could not load project:", error);
        status.textContent = "This project could not be loaded. Please return to the portfolio and try again.";
        status.setAttribute("role", "alert");
    }
}

loadProject();
