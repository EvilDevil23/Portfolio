document.addEventListener("DOMContentLoaded", () => {
    const isTouchDevice = window.matchMedia("(pointer: coarse)").matches;

    // ELEMENTOS DOM
    const titulo = document.getElementById("titulo");
    const subtitulo = document.getElementById("subtitulo");
    const canvas = document.getElementById("particles");
    const ctx = canvas.getContext("2d");

    const fairy = document.getElementById("fairy");
    const fairyCanvas = document.getElementById("fairyCanvas");
    const fairyCtx = fairyCanvas.getContext("2d");

    const initSection = document.getElementById("inicio");
    const developerCard = document.querySelector(".card.developer");
    const designerCard = document.querySelector(".card.designer");
    const developerPage = document.getElementById("developer-page");
    const designerPage = document.getElementById("designer-page");
    const transitionScreen = document.getElementById("transition-screen");
    const footerContact = document.getElementById("foot");

    const mainNav = document.getElementById("main-nav");
    const navMenus = document.querySelectorAll(".nav-links");
    const menuToggle = mainNav.querySelector(".menu-toggle");

    const tapes = document.querySelectorAll(".vhs");
    const previewTitle = document.getElementById("preview-title");
    const previewDescription = document.getElementById("preview-description");
    const previewVideo = document.getElementById("preview-video");
    const previewScreen = document.getElementById("preview-screen");
    const tagsContainer = document.getElementById("preview-tags");

    const projectCards = document.querySelectorAll(".project-card");
    const projectViewer = document.getElementById("project-viewer");
    const viewerClose = document.getElementById("viewer-close");
    const viewerTitle = document.getElementById("viewer-title");
    const viewerDescription = document.getElementById("viewer-description");
    const viewerVideo = document.getElementById("viewer-video");
    const viewerGallery = document.getElementById("viewer-gallery");
    const viewerCode = document.getElementById("viewer-code");
    const viewerTags = document.getElementById("viewer-tags");
    const viewerLink = document.getElementById("viewer-itch");
    const viewerImages = [
        document.getElementById("viewer-image1"),
        document.getElementById("viewer-image2"),
        document.getElementById("viewer-image3")
    ];

    let transicionEnCurso = false;

    // =========================================================================
    // 1. OPTIMIZACIÓN DE VÍDEOS (LAZY LOAD + INTERSECTION OBSERVER)
    // =========================================================================
    function loadAndPlayVideo(videoEl, src) {
        if (!videoEl) return;
        const targetSrc = src || videoEl.dataset.src;
        if (!targetSrc) return;

        if (videoEl.getAttribute("src") !== targetSrc) {
            videoEl.src = targetSrc;
            videoEl.load();
        }
        videoEl.play().catch(() => {});
    }

    const videoObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            const video = entry.target;
            const isFlagship = video.closest("#steam-flagship") !== null;

            if (entry.isIntersecting) {
                if (isTouchDevice || isFlagship) {
                    loadAndPlayVideo(video);
                }
            } else if (!video.paused) {
                video.pause();
            }
        });
    }, { threshold: 0.35 });

    document.querySelectorAll(".lazy-video").forEach(v => videoObserver.observe(v));

    // =========================================================================
    // 2. SISTEMA VHS (SOPORTE RATÓN Y TOQUE EN MÓVIL)
    // =========================================================================
    function renderTags(container, tagsString) {
        container.innerHTML = "";
        tagsString.split(",").forEach(tag => {
            const span = document.createElement("span");
            span.className = "tag";
            span.textContent = tag.trim();
            container.appendChild(span);
        });
    }

    if (tapes.length > 0) {
        renderTags(tagsContainer, tapes[0].dataset.tags);
    }

    function selectTape(tape) {
        if (hasDragged) {
            hasDragged = false;
            return; // Evita activar una cinta al soltar el arrastre del ratón
        }
        if (tape.classList.contains("active") && previewVideo.getAttribute("src")) return;


        if (tape.classList.contains("active") && previewVideo.getAttribute("src")) return;

        tapes.forEach(t => t.classList.remove("active"));
        tape.classList.add("active");

        previewTitle.textContent = tape.dataset.title;
        previewDescription.textContent = tape.dataset.description;
        if (tape.dataset.poster) previewVideo.poster = tape.dataset.poster;

        loadAndPlayVideo(previewVideo, tape.dataset.video);
        renderTags(tagsContainer, tape.dataset.tags);

        previewScreen.classList.remove("screen-change");
        void previewScreen.offsetWidth;
        previewScreen.classList.add("screen-change");

        // Centra la cinta seleccionada en vista móvil/tablet
        if (window.innerWidth <= 900) {
            tape.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "center" });
        }
    }

    tapes.forEach(tape => {
        if (!isTouchDevice) {
            tape.addEventListener("mouseenter", () => selectTape(tape));
        }
        tape.addEventListener("click", () => selectTape(tape));
    });

    // =========================================================================
    // 3. TARJETAS DE PROYECTO Y MODAL (JUEGOS Y CÓDIGO EN GITHUB)
    // =========================================================================
    projectCards.forEach(card => {
        const video = card.querySelector("video");

        if (!isTouchDevice && video) {
            card.addEventListener("mouseenter", () => loadAndPlayVideo(video));
            card.addEventListener("mouseleave", () => {
                video.pause();
                video.currentTime = 0;
            });
        }

        card.querySelector(".project-button").addEventListener("click", () => {
            document.querySelectorAll("video").forEach(v => v.pause());

            const isCodeProject = card.dataset.type === "code";

            viewerTitle.textContent = card.dataset.title;
            viewerDescription.textContent = card.dataset.long;
            viewerLink.href = card.dataset.link;
            viewerLink.textContent = card.dataset.linkLabel || (isCodeProject ? "Ver en GitHub" : "Play on itch.io");
            renderTags(viewerTags, card.dataset.tags);

            if (isCodeProject) {
                viewerVideo.classList.add("hidden");
                viewerGallery.classList.add("hidden");
                viewerCode.classList.remove("hidden");
                viewerCode.querySelector("code").textContent = card.dataset.snippet || "";
            } else {
                viewerCode.classList.add("hidden");
                viewerVideo.classList.remove("hidden");
                viewerGallery.classList.remove("hidden");
                viewerImages[0].src = card.dataset.image1;
                viewerImages[1].src = card.dataset.image2;
                viewerImages[2].src = card.dataset.image3;
                loadAndPlayVideo(viewerVideo, card.dataset.video);
            }

            projectViewer.classList.add("active");
        });
    });

    function closeViewer() {
        projectViewer.classList.remove("active");
        viewerVideo.pause();
        viewerVideo.removeAttribute("src");
        viewerVideo.load();
    }

    viewerClose.addEventListener("click", closeViewer);
    projectViewer.addEventListener("click", (e) => {
        if (e.target === projectViewer) closeViewer();
    });
    document.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && projectViewer.classList.contains("active")) closeViewer();
    });

    // =========================================================================
    // 4. NAVEGACIÓN ENTRE PÁGINAS
    // =========================================================================
    function switchNav(mode) {
        navMenus.forEach(nav => {
            nav.classList.toggle("hidden", nav.dataset.nav !== mode);
        });
    }

    function openSubpage(cardEl, pageEl, mode, contactSlotId) {
        if (transicionEnCurso) return;
        transicionEnCurso = true;

        cardEl.classList.add("launch");
        setTimeout(() => transitionScreen.classList.add("wipe"), 450);

        setTimeout(() => {
            initSection.classList.add("hidden");
            developerPage.classList.remove("active");
            designerPage.classList.remove("active");

            document.getElementById(contactSlotId).appendChild(footerContact);

            pageEl.classList.add("active");
            switchNav(mode);
            window.scrollTo({ top: 0, behavior: "instant" });

            if (mode === "developer") {
                loadAndPlayVideo(previewVideo);
            }

            transitionScreen.classList.remove("wipe");
            cardEl.classList.remove("launch");
            transicionEnCurso = false;
        }, 1000);
    }

    developerCard.addEventListener("click", () => openSubpage(developerCard, developerPage, "developer", "dev-contact"));
    designerCard.addEventListener("click", () => openSubpage(designerCard, designerPage, "designer", "des-contact"));

    document.getElementById("go-developer").addEventListener("click", () => developerCard.click());
    document.getElementById("go-designer").addEventListener("click", () => designerCard.click());

    document.querySelector(".back-button").addEventListener("click", (e) => {
        e.preventDefault();
        document.querySelectorAll("video").forEach(v => v.pause());
        developerPage.classList.remove("active");
        designerPage.classList.remove("active");
        initSection.classList.remove("hidden");
        document.body.insertBefore(footerContact, canvas);
        switchNav("main");
        window.scrollTo({ top: 0, behavior: "instant" });
    });

    menuToggle.addEventListener("click", () => {
        const abierto = mainNav.classList.toggle("menu-open");
        menuToggle.setAttribute("aria-expanded", abierto);
        menuToggle.textContent = abierto ? "✕" : "☰";
    });

    mainNav.querySelectorAll("a, button:not(.menu-toggle)").forEach(item => {
        item.addEventListener("click", () => {
            mainNav.classList.remove("menu-open");
            menuToggle.setAttribute("aria-expanded", "false");
            menuToggle.textContent = "☰";
        });
    });

    if (!isTouchDevice) {
        document.querySelectorAll(".card").forEach(card => {
            card.addEventListener("mousemove", (e) => {
                const rect = card.getBoundingClientRect();
                const rotateY = (e.clientX - rect.left - rect.width / 2) / 15;
                const rotateX = -(e.clientY - rect.top - rect.height / 2) / 15;
                card.style.transform = `translateY(-35px) scale(1.1) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
            });
            card.addEventListener("mouseleave", () => {
                const rot = card.classList.contains("developer") ? -8 : 8;
                card.style.transform = `translateY(0) scale(1) rotate(${rot}deg)`;
            });
        });
    }

    // =========================================================================
    // 5. PARTÍCULAS Y EFECTO MÁQUINA DE ESCRIBIR
    // =========================================================================
    let fairyX = window.innerWidth / 2;
    let fairyY = window.innerHeight / 2;
    let mouseX = fairyX;
    let mouseY = fairyY;
    let lastMouseX = mouseX;
    let lastMouseY = mouseY;

    if (!isTouchDevice) {
        window.addEventListener("mousemove", (e) => {
            mouseX = e.clientX;
            mouseY = e.clientY;
        }, { passive: true });
    }

    function resizeCanvas() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
        if (!isTouchDevice) {
            fairyCanvas.width = window.innerWidth;
            fairyCanvas.height = window.innerHeight;
        }
    }
    window.addEventListener("resize", resizeCanvas);
    resizeCanvas();

    class Particle {
        constructor() {
            this.x = Math.random() * canvas.width;
            this.y = Math.random() * canvas.height;
            this.size = Math.random() * 3 + 0.8;
            this.isStar = Math.random() < 0.35;
            this.speedY = Math.random() * 0.4 + 0.2;
            this.opacity = Math.random();
            this.fadeSpeed = Math.random() * 0.02 + 0.005;
        }
        draw() {
            ctx.fillStyle = `rgba(180, 220, 255, ${this.opacity})`;
            if (this.isStar) {
                const s = this.size + 1;
                ctx.beginPath();
                ctx.moveTo(this.x, this.y - s);
                ctx.lineTo(this.x + s / 4, this.y - s / 4);
                ctx.lineTo(this.x + s, this.y);
                ctx.lineTo(this.x + s / 4, this.y + s / 4);
                ctx.lineTo(this.x, this.y + s);
                ctx.lineTo(this.x - s / 4, this.y + s / 4);
                ctx.lineTo(this.x - s, this.y);
                ctx.lineTo(this.x - s / 4, this.y - s / 4);
                ctx.closePath();
                ctx.fill();
            } else {
                ctx.beginPath();
                ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
                ctx.fill();
            }
        }
        update() {
            this.y -= this.speedY;
            if (this.y < -10) {
                this.y = canvas.height + 10;
                this.x = Math.random() * canvas.width;
            }
            this.opacity += this.fadeSpeed;
            if (this.opacity >= 1 || this.opacity <= 0.2) this.fadeSpeed *= -1;
        }
    }

    const particleCount = isTouchDevice ? 35 : 110;
    const particles = Array.from({ length: particleCount }, () => new Particle());
    const fairyTrail = [];

    function animate() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        particles.forEach(p => { p.update(); p.draw(); });

        if (!isTouchDevice) {
            fairyCtx.clearRect(0, 0, fairyCanvas.width, fairyCanvas.height);
            fairyX += (mouseX - fairyX) * 0.08;
            fairyY += (mouseY - fairyY) * 0.08;
            fairy.style.left = `${fairyX}px`;
            fairy.style.top = `${fairyY}px`;

            if (Math.abs(mouseX - lastMouseX) > 2 || Math.abs(mouseY - lastMouseY) > 2) {
                fairyTrail.push({
                    x: fairyX, y: fairyY, size: Math.random() * 4 + 2,
                    life: 1, vx: (Math.random() - 0.5) * 2, vy: -Math.random() * 1.5
                });
            }
            lastMouseX = mouseX;
            lastMouseY = mouseY;

            for (let i = fairyTrail.length - 1; i >= 0; i--) {
                const pt = fairyTrail[i];
                pt.x += pt.vx;
                pt.y += pt.vy;
                pt.life -= 0.025;
                if (pt.life <= 0) {
                    fairyTrail.splice(i, 1);
                } else {
                    fairyCtx.fillStyle = `rgba(200, 230, 255, ${pt.life})`;
                    fairyCtx.beginPath();
                    fairyCtx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2);
                    fairyCtx.fill();
                }
            }
        }
        requestAnimationFrame(animate);
    }
    animate();

    function escribir(elemento, texto, velocidad) {
        let i = 0;
        const intervalo = setInterval(() => {
            elemento.textContent = texto.substring(0, i);
            i++;
            if (i > texto.length) clearInterval(intervalo);
        }, velocidad);
    }

    const textoTitulo = window.innerWidth <= 600 ? "Hi, I'm\nMiguel" : "Hi, I'm Miguel";
    escribir(titulo, textoTitulo, 85);
    setTimeout(() => escribir(subtitulo, "Game Developer & Designer", 45), 1600);
});


// =========================================================================
    // DESLIZAMIENTO CON RATÓN Y CENTRADO AUTOMÁTICO DEL CARRUSEL VHS
    // =========================================================================
    const vhsShelf = document.getElementById("vhs-shelf");
    let isDown = false;
    let startX = 0;
    let scrollLeft = 0;
    let hasDragged = false;

    if (vhsShelf) {
        // 1. Arrastrar con el ratón (click & drag)
        vhsShelf.addEventListener("mousedown", (e) => {
            if (window.innerWidth > 900) return;
            isDown = true;
            hasDragged = false;
            vhsShelf.classList.add("dragging");
            startX = e.pageX - vhsShelf.offsetLeft;
            scrollLeft = vhsShelf.scrollLeft;
        });

        window.addEventListener("mouseup", () => {
            if (!isDown) return;
            isDown = false;
            vhsShelf.classList.remove("dragging");
        });

        vhsShelf.addEventListener("mousemove", (e) => {
            if (!isDown) return;
            e.preventDefault();
            const x = e.pageX - vhsShelf.offsetLeft;
            const walk = (x - startX) * 1.5;
            if (Math.abs(walk) > 5) hasDragged = true;
            vhsShelf.scrollLeft = scrollLeft - walk;
        });

        // 2. Mover horizontalmente con la rueda del ratón
        vhsShelf.addEventListener("wheel", (e) => {
            if (window.innerWidth <= 900 && Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
                e.preventDefault();
                vhsShelf.scrollLeft += e.deltaY;
            }
        }, { passive: false });
    }


    // =========================================================================
    // VISOR DE GALERÍA DESIGNER (LIGHTBOX)
    // =========================================================================
    const artViewer = document.getElementById("art-viewer");
    const artViewerImg = document.getElementById("art-viewer-img");
    const artClose = document.getElementById("art-close");

    document.querySelectorAll(".bento-item img").forEach(img => {
        img.addEventListener("click", () => {
            artViewerImg.src = img.src;
            artViewerImg.alt = img.alt;
            artViewer.classList.add("active");
        });
    });

    function closeArtViewer() {
        artViewer.classList.remove("active");
    }

    if (artClose && artViewer) {
        artClose.addEventListener("click", closeArtViewer);
        artViewer.addEventListener("click", (e) => {
            if (e.target === artViewer) closeArtViewer();
        });
        document.addEventListener("keydown", (e) => {
            if (e.key === "Escape" && artViewer.classList.contains("active")) {
                closeArtViewer();
            }
        });
    }

    