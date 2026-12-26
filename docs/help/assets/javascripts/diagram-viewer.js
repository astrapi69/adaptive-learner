/**
 * Zoom and pan for the wide diagrams of the help site (#3875).
 *
 * A block ``<div class="diagram-viewer" markdown>`` around a Mermaid fence
 * (scripts/generate_er_diagrams.py writes one around each area diagram of
 * the data-model page) becomes a view in which the diagram is shown whole on
 * load and can be zoomed and moved: by mouse (drag, Ctrl + wheel), by touch
 * (drag, pinch) and by keyboard (+, -, 0, arrow keys), and by the buttons
 * above it.
 *
 * mkdocs-material renders every Mermaid block into a closed shadow root of a
 * ``div.mermaid`` host that replaces the ``pre.mermaid``, so no page script
 * can reach the SVG. The viewer does not need to: it waits for that host,
 * moves it into a stage of its own, and panzoom (vendored next to this file,
 * @panzoom/panzoom 4.6.2) scales and moves the stage by CSS transform. The
 * diagram keeps Material's rendering and colours.
 *
 * Without JavaScript, or without panzoom, the block stays what it was: the
 * diagram at its natural size, scrolling sideways inside its block.
 */
(function () {
    "use strict";

    /** Button texts and the help line, per help language; English is the fallback. */
    var LABELS = {
        de: {
            zoomIn: "Vergrößern",
            zoomOut: "Verkleinern",
            fit: "Einpassen",
            view: "Diagramm, verschieb- und zoombar",
            hint: "Ziehen verschiebt das Diagramm, Strg + Mausrad oder zwei Finger zoomen. Tasten: + − 0 und Pfeile.",
        },
        en: {
            zoomIn: "Zoom in",
            zoomOut: "Zoom out",
            fit: "Fit",
            view: "Diagram, can be moved and zoomed",
            hint: "Drag to move the diagram, Ctrl + wheel or two fingers to zoom. Keys: + − 0 and arrows.",
        },
        es: {
            zoomIn: "Ampliar",
            zoomOut: "Reducir",
            fit: "Ajustar",
            view: "Diagrama, se puede mover y ampliar",
            hint: "Arrastra para mover el diagrama, Ctrl + rueda o dos dedos para hacer zoom. Teclas: + − 0 y flechas.",
        },
        fr: {
            zoomIn: "Agrandir",
            zoomOut: "Réduire",
            fit: "Ajuster",
            view: "Diagramme, déplaçable et zoomable",
            hint: "Faites glisser pour déplacer le diagramme, Ctrl + molette ou deux doigts pour zoomer. Touches : + − 0 et flèches.",
        },
        el: {
            zoomIn: "Μεγέθυνση",
            zoomOut: "Σμίκρυνση",
            fit: "Προσαρμογή",
            view: "Διάγραμμα, μετακινείται και μεγεθύνεται",
            hint: "Σύρετε για να μετακινήσετε το διάγραμμα, Ctrl + ροδέλα ή δύο δάχτυλα για ζουμ. Πλήκτρα: + − 0 και βέλη.",
        },
        pt: {
            zoomIn: "Ampliar",
            zoomOut: "Reduzir",
            fit: "Ajustar",
            view: "Diagrama, pode ser movido e ampliado",
            hint: "Arraste para mover o diagrama, Ctrl + roda ou dois dedos para fazer zoom. Teclas: + − 0 e setas.",
        },
        tr: {
            zoomIn: "Yakınlaştır",
            zoomOut: "Uzaklaştır",
            fit: "Sığdır",
            view: "Diyagram, taşınabilir ve yakınlaştırılabilir",
            hint: "Diyagramı taşımak için sürükleyin, yakınlaştırmak için Ctrl + fare tekerleği veya iki parmak. Tuşlar: + − 0 ve oklar.",
        },
        ja: {
            zoomIn: "拡大",
            zoomOut: "縮小",
            fit: "全体表示",
            view: "図（移動・ズーム可能）",
            hint: "ドラッグで図を移動、Ctrl + ホイールまたは2本の指でズーム。キー: + − 0 と矢印。",
        },
    };

    /** The smallest view height in px. */
    var MIN_HEIGHT = 200;
    /** The largest view height as a share of the window, so a phone keeps room to scroll the page. */
    var MAX_HEIGHT_SHARE = 0.6;
    /** Twice the natural size is the closest zoom. */
    var MAX_SCALE = 2;
    /** Panzoom's zoom step: a button press or key multiplies the scale by e^STEP. */
    var STEP = 0.3;
    /** Screen pixels an arrow key moves the diagram. */
    var KEY_PAN = 60;

    var mounted = 0;

    function labelsFor(lang) {
        var base = String(lang || "en").toLowerCase().split("-")[0];
        return LABELS[base] || LABELS.en;
    }

    /** The view height: the diagram fitted to the view's width, within the bounds. */
    function viewHeight(diagram, viewWidth, windowHeight) {
        var fitted = diagram.height * Math.min(viewWidth / diagram.width, 1);
        var max = Math.max(MIN_HEIGHT, windowHeight * MAX_HEIGHT_SHARE);
        return Math.round(Math.min(Math.max(fitted, MIN_HEIGHT), max));
    }

    /**
     * The transform that shows the whole diagram centred in the view, never
     * larger than its natural size.
     *
     * Panzoom keeps its default transform-origin for HTML elements, the
     * stage's centre (changing it breaks focal-point zooming), and writes
     * ``scale(s) translate(x, y)``. The stage's left edge then lands at
     * ``w/2 + s * (x - w/2)``; centring it at ``(viewWidth - s * w) / 2``
     * gives ``x = (viewWidth - w) / (2 * s)``, and the same for y.
     */
    function fit(diagram, view) {
        var scale = Math.min(view.width / diagram.width, view.height / diagram.height, 1);
        return {
            scale: scale,
            x: (view.width - diagram.width) / (2 * scale),
            y: (view.height - diagram.height) / (2 * scale),
        };
    }

    function makeButton(text, label, onClick) {
        var element = document.createElement("button");
        element.type = "button";
        element.className = "diagram-viewer__button";
        element.textContent = text;
        element.title = label;
        element.setAttribute("aria-label", label);
        element.addEventListener("click", onClick);
        return element;
    }

    /** Builds the viewer around Material's rendered host; false when there is nothing to show. */
    function mount(block, host) {
        var labels = labelsFor(document.documentElement.lang);
        var hintId = "diagram-viewer-hint-" + (mounted += 1);

        var toolbar = document.createElement("div");
        toolbar.className = "diagram-viewer__toolbar";
        var hint = document.createElement("p");
        hint.className = "diagram-viewer__hint";
        hint.id = hintId;
        hint.textContent = labels.hint;
        var view = document.createElement("div");
        view.className = "diagram-viewer__view";
        view.tabIndex = 0;
        view.setAttribute("role", "group");
        view.setAttribute("aria-label", labels.view);
        view.setAttribute("aria-describedby", hintId);
        var stage = document.createElement("div");
        stage.className = "diagram-viewer__stage";

        block.insertBefore(toolbar, host);
        block.insertBefore(hint, host);
        block.insertBefore(view, host);
        view.appendChild(stage);
        stage.appendChild(host);
        block.classList.add("diagram-viewer--active");

        var diagram = {width: stage.offsetWidth, height: stage.offsetHeight};
        if (!diagram.width || !diagram.height) {
            block.classList.remove("diagram-viewer--active");
            block.insertBefore(host, toolbar);
            block.removeChild(toolbar);
            block.removeChild(hint);
            block.removeChild(view);
            return false;
        }

        var width = view.clientWidth;
        view.style.height = viewHeight(diagram, width, window.innerHeight) + "px";
        var start = fit(diagram, {width: width, height: view.clientHeight});
        var panzoom = window.Panzoom(stage, {
            // The whole view takes the drag, not only the diagram inside it.
            canvas: true,
            startScale: start.scale,
            startX: start.x,
            startY: start.y,
            minScale: start.scale / 2,
            maxScale: MAX_SCALE,
            step: STEP,
            pinchAndPan: true,
            cursor: "grab",
        });

        function refit() {
            var newWidth = view.clientWidth;
            // A phone fires resize when its address bar slides in or out;
            // only a new width (rotation, window resize) fits the diagram again.
            if (!newWidth || newWidth === width) return;
            width = newWidth;
            view.style.height = viewHeight(diagram, width, window.innerHeight) + "px";
            start = fit(diagram, {width: width, height: view.clientHeight});
            panzoom.setOptions({startScale: start.scale, startX: start.x, startY: start.y, minScale: start.scale / 2});
            panzoom.reset({animate: false});
        }

        function zoomAtCentre(factor) {
            var box = view.getBoundingClientRect();
            panzoom.zoomToPoint(panzoom.getScale() * factor, {
                clientX: box.left + box.width / 2,
                clientY: box.top + box.height / 2,
            });
        }

        function panBy(dx, dy) {
            var scale = panzoom.getScale();
            panzoom.pan(dx / scale, dy / scale, {relative: true});
        }

        toolbar.appendChild(makeButton("+", labels.zoomIn, function () { zoomAtCentre(Math.exp(STEP)); }));
        toolbar.appendChild(makeButton("−", labels.zoomOut, function () { zoomAtCentre(Math.exp(-STEP)); }));
        toolbar.appendChild(makeButton(labels.fit, labels.fit, function () { panzoom.reset({animate: false}); }));

        view.addEventListener("wheel", function (event) {
            // A plain wheel scrolls the page; only Ctrl (or a trackpad pinch,
            // which the browser reports as Ctrl + wheel) zooms the diagram.
            if (event.ctrlKey || event.metaKey) panzoom.zoomWithWheel(event);
        }, {passive: false});

        var keys = {
            "+": function () { zoomAtCentre(Math.exp(STEP)); },
            "=": function () { zoomAtCentre(Math.exp(STEP)); },
            "-": function () { zoomAtCentre(Math.exp(-STEP)); },
            "0": function () { panzoom.reset({animate: false}); },
            ArrowLeft: function () { panBy(KEY_PAN, 0); },
            ArrowRight: function () { panBy(-KEY_PAN, 0); },
            ArrowUp: function () { panBy(0, KEY_PAN); },
            ArrowDown: function () { panBy(0, -KEY_PAN); },
        };
        view.addEventListener("keydown", function (event) {
            var action = keys[event.key];
            if (!action || event.altKey || event.ctrlKey || event.metaKey) return;
            event.preventDefault();
            action();
        });
        window.addEventListener("resize", refit);
        return true;
    }

    /** Mounts the viewer as soon as Material has replaced the block's pre with its host. */
    function watch(block) {
        var host = block.querySelector("div.mermaid");
        if (host) {
            mount(block, host);
            return;
        }
        var observer = new MutationObserver(function () {
            var rendered = block.querySelector("div.mermaid");
            if (!rendered) return;
            observer.disconnect();
            mount(block, rendered);
        });
        observer.observe(block, {childList: true, subtree: true});
    }

    function start() {
        if (typeof window.Panzoom !== "function") return;
        var blocks = document.querySelectorAll(".diagram-viewer");
        for (var i = 0; i < blocks.length; i += 1) watch(blocks[i]);
    }

    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
    else start();
})();
