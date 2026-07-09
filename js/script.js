/* ==========================================================================
   GALPÃO DA COSTELA - SJP
   Script principal — JavaScript puro (sem dependências)
   ========================================================================== */

document.addEventListener("DOMContentLoaded", () => {
  /* ---------- 1. LOADING SCREEN ---------- */
  const loadingScreen = document.getElementById("loading-screen");
  window.addEventListener("load", () => {
    setTimeout(() => loadingScreen.classList.add("hidden"), 400);
  });
  // Fallback: garante que a tela de loading suma mesmo se 'load' demorar
  setTimeout(
    () => loadingScreen && loadingScreen.classList.add("hidden"),
    2500,
  );

  /* ---------- 2. NAVBAR: fundo ao rolar + menu ativo ---------- */
  const navbar = document.getElementById("navbar");
  const sections = document.querySelectorAll("section[id]");
  const navAnchors = document.querySelectorAll('.nav-links a[href^="#"]');

  function handleScroll() {
    navbar.classList.toggle("scrolled", window.scrollY > 40);

    let current = "";
    sections.forEach((section) => {
      const top = section.offsetTop - 140;
      if (window.scrollY >= top) current = section.getAttribute("id");
    });
    navAnchors.forEach((a) => {
      a.classList.toggle("active", a.getAttribute("href") === `#${current}`);
    });

    // Botão voltar ao topo
    backToTop.classList.toggle("show", window.scrollY > 600);

    // Efeito parallax sutil no hero
    if (heroBg) {
      const offset = Math.min(window.scrollY * 0.35, 180);
      heroBg.style.transform = `translateY(${offset}px) scale(1.05)`;
    }
  }
  window.addEventListener("scroll", handleScroll, { passive: true });
  handleScroll();

  /* ---------- 3. MENU HAMBÚRGUER ---------- */
  const hamburger = document.getElementById("hamburger");
  const navLinks = document.getElementById("nav-links");

  hamburger.addEventListener("click", () => {
    const isOpen = navLinks.classList.toggle("open");
    hamburger.classList.toggle("open", isOpen);
    hamburger.setAttribute("aria-expanded", isOpen);
    document.body.style.overflow = isOpen ? "hidden" : "";
  });

  navAnchors.forEach((a) => {
    a.addEventListener("click", () => {
      navLinks.classList.remove("open");
      hamburger.classList.remove("open");
      hamburger.setAttribute("aria-expanded", "false");
      document.body.style.overflow = "";
    });
  });

  /* ---------- 4. HERO PARALLAX (ref) ---------- */
  const heroBg = document.getElementById("hero-bg");

  /* ---------- 5. SCROLL REVEAL (IntersectionObserver) ---------- */
  const revealEls = document.querySelectorAll(
    ".reveal, .reveal-zoom, .reveal-left, .reveal-right",
  );
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15, rootMargin: "0px 0px -60px 0px" },
  );
  revealEls.forEach((el) => revealObserver.observe(el));

  /* ---------- 6. CONTADORES ANIMADOS (Avaliações) ---------- */
  const counters = document.querySelectorAll("[data-counter]");
  const counterObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        const target = parseFloat(el.dataset.counter);
        const isDecimal = !Number.isInteger(target);
        const duration = 1400;
        const start = performance.now();

        function tick(now) {
          const progress = Math.min((now - start) / duration, 1);
          const eased = 1 - Math.pow(1 - progress, 3);
          const value = target * eased;
          el.textContent = isDecimal ? value.toFixed(1) : Math.round(value);
          if (progress < 1) requestAnimationFrame(tick);
          else el.textContent = isDecimal ? target.toFixed(1) : target;
        }
        requestAnimationFrame(tick);
        counterObserver.unobserve(el);
      });
    },
    { threshold: 0.6 },
  );
  counters.forEach((el) => counterObserver.observe(el));

  /* ---------- 7. FILTRO DO CARDÁPIO ---------- */
  const menuTabs = document.querySelectorAll(".menu-tab");
  const menuItems = document.querySelectorAll(".menu-item");

  menuTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      menuTabs.forEach((t) => t.classList.remove("active"));
      tab.classList.add("active");
      const cat = tab.dataset.cat;

      menuItems.forEach((item) => {
        const match = item.dataset.cat === cat;
        item.classList.toggle("show", match);
      });
    });
  });

  /* ---------- 8. GALERIA + LIGHTBOX ---------- */
  const galleryItems = Array.from(
    document.querySelectorAll(".gallery-item img"),
  );
  const lightbox = document.getElementById("lightbox");
  const lightboxImg = document.getElementById("lightbox-img");
  const lightboxClose = document.getElementById("lightbox-close");
  const lightboxPrev = document.getElementById("lightbox-prev");
  const lightboxNext = document.getElementById("lightbox-next");
  let currentIndex = 0;

  function openLightbox(index) {
    currentIndex = index;
    lightboxImg.src = galleryItems[index].src.replace("w=600", "w=1400");
    lightboxImg.alt = galleryItems[index].alt;
    lightbox.classList.add("open");
    document.body.style.overflow = "hidden";
  }
  function closeLightbox() {
    lightbox.classList.remove("open");
    document.body.style.overflow = "";
  }
  function showRelative(step) {
    currentIndex =
      (currentIndex + step + galleryItems.length) % galleryItems.length;
    lightboxImg.src = galleryItems[currentIndex].src.replace("w=600", "w=1400");
    lightboxImg.alt = galleryItems[currentIndex].alt;
  }

  galleryItems.forEach((img, index) => {
    img.parentElement.addEventListener("click", () => openLightbox(index));
  });
  lightboxClose.addEventListener("click", closeLightbox);
  lightboxPrev.addEventListener("click", () => showRelative(-1));
  lightboxNext.addEventListener("click", () => showRelative(1));
  lightbox.addEventListener("click", (e) => {
    if (e.target === lightbox) closeLightbox();
  });
  document.addEventListener("keydown", (e) => {
    if (!lightbox.classList.contains("open")) return;
    if (e.key === "Escape") closeLightbox();
    if (e.key === "ArrowRight") showRelative(1);
    if (e.key === "ArrowLeft") showRelative(-1);
  });

  /* ---------- 9. BOTÃO VOLTAR AO TOPO ---------- */
  const backToTop = document.getElementById("back-to-top");
  backToTop.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  /* ---------- 10. EFEITO RIPPLE NOS BOTÕES ---------- */
  document.querySelectorAll("[data-ripple]").forEach((btn) => {
    btn.addEventListener("click", function (e) {
      const rect = this.getBoundingClientRect();
      const ripple = document.createElement("span");
      const size = Math.max(rect.width, rect.height);
      ripple.className = "ripple";
      ripple.style.width = ripple.style.height = `${size}px`;
      ripple.style.left = `${e.clientX - rect.left - size / 2}px`;
      ripple.style.top = `${e.clientY - rect.top - size / 2}px`;
      this.appendChild(ripple);
      setTimeout(() => ripple.remove(), 650);
    });
  });

  /* ---------- 11. ANO DINÂMICO NO RODAPÉ ---------- */
  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();
});
