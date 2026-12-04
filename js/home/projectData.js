const cmsOrigin = "https://nathnatss.com";
const projectsUrl = new URL("../../proyectos.php", import.meta.url);

function textValue(field) {
    if (typeof field === "string" || typeof field === "number") {
        return String(field).trim();
    }

    if (!field || typeof field !== "object") return "";

    return new DOMParser()
        .parseFromString(field.processed || field.value || "", "text/html")
        .body.textContent.trim();
}

function findResource(included, reference) {
    return included.find(item =>
        item.id === reference?.id && item.type === reference?.type
    );
}

function mapProject(project, included) {
    const attributes = project.attributes || {};
    const categoryReference = project.relationships?.field_categoria?.data;
    const categoryReferences = Array.isArray(categoryReference)
        ? categoryReference
        : categoryReference ? [categoryReference] : [];
    const categories = categoryReferences
        .map(reference => findResource(included, reference)?.attributes?.name)
        .filter(Boolean);
    const coverReference = project.relationships?.field_portada_principal?.data;
    const cover = findResource(included, coverReference)?.attributes?.uri?.url;

    return {
        id: project.id,
        name: textValue(attributes.title),
        description: textValue(attributes.field_descripcion_breve),
        image: resolveImageUrl(cover || ""),
        portfolioCategory: categories.join(", "),
        year: textValue(attributes.field_anio),
        client: textValue(attributes.field_cliente),
        featured: attributes.field_destacado === true,
        link: `detalleProyecto.html?id=${encodeURIComponent(project.id)}`
    };
}

export async function loadProjects() {
    const response = await fetch(projectsUrl, { cache: "no-store" });
    if (!response.ok) {
        throw new Error(`Could not load projects from Drupal: ${response.status} ${response.statusText}`);
    }

    const payload = await response.json();
    const included = payload.included || [];
    const projects = (payload.data || [])
        .map(project => mapProject(project, included))
        .filter(project => project.id && project.name && project.image);
    const featuredProjects = projects.filter(project => project.featured);
    const visibleProjects = featuredProjects.length > 0 ? featuredProjects : projects;

    if (visibleProjects.length === 0) {
        throw new Error("Drupal did not return displayable featured projects.");
    }

    return visibleProjects;
}

export function resolveImageUrl(image) {
    return image ? new URL(image, cmsOrigin).href : "";
}