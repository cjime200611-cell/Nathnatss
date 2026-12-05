const BASE_URL = "https://nathnatss.com";
const API_URL = "proyectos.php";
const portfolio = document.getElementById("portfolio");

async function cargarProyectos() {
    try {
        const response = await fetch(API_URL);

        if (!response.ok) {
            throw new Error(`Error HTTP: ${response.status}`);
        }

        const json = await response.json();
        const proyectos = json.data || [];
        const relaciones = json.included || [];

        portfolio.replaceChildren();

        proyectos.forEach(proyecto => {
            const atributos = proyecto.attributes || {};
            const relacionesProyecto = proyecto.relationships || {};
            const id = atributos.drupal_internal__nid;
            const titulo = atributos.title || "";
            const anio = atributos.field_anio || "";
            const descripcion =
                atributos.field_descripcion_breve?.value ??
                atributos.field_descripcion_breve ??
                "";
            const portadaRef = relacionesProyecto.field_portada_principal?.data;
            const portada = relaciones.find(item =>
                item.id === portadaRef?.id &&
                item.type === portadaRef?.type
            );
            const rutaImagen = portada?.attributes?.uri?.url;
            const categoriaRef = relacionesProyecto.field_categoria?.data;
            const referenciasCategorias = Array.isArray(categoriaRef)
                ? categoriaRef
                : categoriaRef ? [categoriaRef] : [];
            const categorias = referenciasCategorias.map(ref => {
                const categoria = relaciones.find(item =>
                    item.id === ref.id &&
                    item.type === ref.type
                );
                return categoria?.attributes?.name || "";
            }).filter(Boolean);
            const nombreCategoria =
                categorias.join(", ") ||
                atributos.field_categoria ||
                "";
            const card = document.createElement("a");

            card.className = "project-card";
            card.href = `detalleProyecto.html?id=${encodeURIComponent(proyecto.id)}`;
            card.id = `proyecto-${id}`;
            card.dataset.drupalField = "drupal_internal__nid";
            card.dataset.nid = id;
            card.innerHTML = `
                <div class="cover-design">
                    <img
                        id="proyecto-portada-${id}"
                        data-drupal-field="field_portada_principal"
                        loading="lazy"
                        alt="">
                    <div class="category-tag">
                        <h2
                            id="proyecto-categoria-${id}"
                            data-drupal-field="field_categoria"></h2>
                    </div>
                </div>
                <div class="project-info">
                    <div class="project-details">
                        <h3
                            id="proyecto-titulo-${id}"
                            data-drupal-field="title"></h3>
                        <p
                            id="proyecto-descripcion-breve-${id}"
                            data-drupal-field="field_descripcion_breve"></p>
                    </div>
                    <div class="project-year">
                        <h4
                            id="proyecto-anio-${id}"
                            data-drupal-field="field_anio"></h4>
                    </div>
                </div>
            `;

            const image = card.querySelector("img");
            function showMissingImage() {
                console.warn("Project image unavailable:", proyecto.id);
                const message = document.createElement("p");
                message.className = "project-image-unavailable";
                message.textContent = "Project image unavailable";
                image.replaceWith(message);
            }

            if (rutaImagen) {
                image.addEventListener("error", showMissingImage, { once: true });
                image.alt = portadaRef?.meta?.alt || titulo;
                image.src = new URL(rutaImagen, BASE_URL).href;
            } else {
                showMissingImage();
            }
            card.querySelector("h2").textContent = nombreCategoria;
            card.querySelector("h3").textContent = titulo;
            card.querySelector(".project-details p").textContent = descripcion;
            card.querySelector("h4").textContent = anio;

            portfolio.appendChild(card);
        });

        portfolio.dataset.loaded = "true";
        document.dispatchEvent(new Event("portfolio:loaded"));
    } catch (error) {
        console.error("Error cargando proyectos:", error);
        portfolio.innerHTML = "<p>No se pudieron cargar los proyectos.</p>";
    }
}

cargarProyectos();
