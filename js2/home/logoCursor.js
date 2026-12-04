// Muestra el logo con una estela ligera solo en dispositivos con mouse.
export function initializeLogoCursor() {
    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

    if (!finePointer.matches || reducedMotion.matches) {
        return;
    }

    const layer = document.createElement("div");
    layer.className = "logo-cursor";
    layer.setAttribute("aria-hidden", "true");

    const marks = [38, 33, 28, 24, 20, 16, 12, 8].map(function (size, index) {
        const mark = document.createElement("img");
        mark.className = index === 0 ? "logo-cursor__mark logo-cursor__mark--main" : "logo-cursor__mark";
        mark.src = new URL(
            index === 0
                ? "../../public/assets/shared/cursor.png"
                : "../../public/assets/shared/logo.png",
            import.meta.url
        ).href;
        mark.alt = "";
        mark.draggable = false;
        mark.style.width = size + "px";
        mark.style.opacity = String(index === 0 ? 1 : 0.55 - index * 0.06);
        layer.append(mark);
        return { element: mark, x: 0, y: 0 };
    });

    document.body.append(layer);

    let targetX = 0;
    let targetY = 0;
    let trailX = 0;
    let trailY = 0;
    let animationFrame = 0;
    let hasPointer = false;
    let idleTimer = 0;
    let isIdle = true;
    const trailThreshold = 14;
    const mainSize = 38;

    function animate() {
        let leaderX = targetX;
        let leaderY = targetY;
        let remainingDistance = 0;

        marks.slice(0, isIdle ? 1 : marks.length).forEach(function (mark, index) {
            if (index === 1) {
                leaderX = trailX;
                leaderY = trailY;
            }

            const previousX = mark.x;
            const previousY = mark.y;
            const followSpeed = index === 0 ? 0.58 : 0.24;

            mark.x += (leaderX - mark.x) * followSpeed;
            mark.y += (leaderY - mark.y) * followSpeed;
            const hotspot = index === 0 ? "" : " translate(" + mainSize / 2 + "px, " + mainSize / 2 + "px) translate(-50%, -50%)";
            mark.element.style.transform = "translate3d(" + mark.x + "px, " + mark.y + "px, 0)" + hotspot;
            remainingDistance = Math.max(remainingDistance, Math.abs(mark.x - previousX), Math.abs(mark.y - previousY));
            leaderX = mark.x;
            leaderY = mark.y;
        });

        animationFrame = remainingDistance > 0.1 ? window.requestAnimationFrame(animate) : 0;
    }

    document.addEventListener("pointermove", function (event) {
        targetX = event.clientX;
        targetY = event.clientY;

        if (!hasPointer || Math.hypot(targetX - trailX, targetY - trailY) >= trailThreshold) {
            trailX = targetX;
            trailY = targetY;
        }

        if (isIdle) {
            // La estela estaba oculta y sin animar: reaparece desde el cursor.
            marks.forEach(function (mark) {
                mark.x = targetX;
                mark.y = targetY;
            });
            trailX = targetX;
            trailY = targetY;
            isIdle = false;
        }

        layer.classList.add("is-visible");
        layer.classList.remove("is-idle");
        document.body.classList.add("has-logo-cursor");
        window.clearTimeout(idleTimer);
        idleTimer = window.setTimeout(function () {
            isIdle = true;
            layer.classList.add("is-idle");
        }, 120);

        if (!animationFrame) {
            if (!hasPointer) {
                marks.forEach(function (mark) {
                    mark.x = targetX;
                    mark.y = targetY;
                });
                hasPointer = true;
            }
            animationFrame = window.requestAnimationFrame(animate);
        }
    }, { passive: true });

    document.addEventListener("pointerout", function (event) {
        if (event.relatedTarget) {
            return;
        }

        layer.classList.remove("is-visible");
        document.body.classList.remove("has-logo-cursor");
    });
}
