(() => {
  "use strict";
  document.documentElement.classList.add("js");

  const header = document.querySelector(".site-header");
  const toggle = document.querySelector(".menu-toggle");
  const menu = document.querySelector("#mobile-nav");
  const mobileQuery = window.matchMedia("(max-width: 640px)");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  /* 1. Menu Móvel Acessível */
  function closeMenu(returnFocus = false) {
    if (!menu || !toggle) return;
    menu.hidden = true;
    toggle.setAttribute("aria-expanded", "false");
    toggle.setAttribute("aria-label", "Abrir menu");
    if (returnFocus) toggle.focus();
  }

  if (toggle && menu) {
    toggle.addEventListener("click", () => {
      const opening = menu.hidden;
      menu.hidden = !opening;
      toggle.setAttribute("aria-expanded", String(opening));
      toggle.setAttribute("aria-label", opening ? "Fechar menu" : "Abrir menu");
    });

    menu.addEventListener("click", (event) => {
      const link = event.target.closest("a");
      if (!link) return;
      if (!link.hash) {
        closeMenu();
        return;
      }
      const destination = document.querySelector(link.hash);
      if (destination) {
        event.preventDefault();
        closeMenu();
        history.pushState(null, "", link.hash);
        destination.scrollIntoView({
          behavior: reducedMotion.matches ? "instant" : "smooth",
          block: "start",
        });
      }
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && !menu.hidden) closeMenu(true);
    });

    document.addEventListener("click", (event) => {
      if (header && !header.contains(event.target) && !menu.hidden) closeMenu();
    });

    mobileQuery.addEventListener("change", () => closeMenu());
  }

  /* 2. Barra Sticky Mobile */
  const stickyContact = document.querySelector(".mobile-contact");
  const stickyStart = document.querySelector(
    document.body.dataset.stickyStart || "#coberturas",
  );
  const contact = document.querySelector(
    document.body.dataset.contactSection || "#contato",
  );
  let scheduled = false;

  function updateScrollState() {
    if (stickyContact && stickyStart) {
      const contentReached = stickyStart.getBoundingClientRect().top < 140;
      const contactVisible = contact
        ? contact.getBoundingClientRect().top < window.innerHeight
        : false;
      const showSticky = mobileQuery.matches && contentReached && !contactVisible;
      stickyContact.classList.toggle("visible", showSticky);
      stickyContact.inert = !showSticky;
      stickyContact.setAttribute("aria-hidden", String(!showSticky));
    }
    scheduled = false;
  }

  function requestScrollState() {
    if (scheduled) return;
    scheduled = true;
    window.requestAnimationFrame(updateScrollState);
  }

  window.addEventListener("scroll", requestScrollState, { passive: true });
  window.addEventListener("resize", requestScrollState, { passive: true });
  updateScrollState();

  /* 3. Carrossel da Hero (3 cenários com fundo, foto e retrato variáveis) */
  const hero = document.querySelector(".hero");
  if (hero) {
    const totalSlides = 3;
    const copySlides = hero.querySelectorAll(".hero-slide-copy");
    const figureSlides = hero.querySelectorAll(".hero-figure");
    const dots = hero.querySelectorAll("[data-slide-to]");
    const prevBtn = hero.querySelector("[data-carousel-prev]");
    const nextBtn = hero.querySelector("[data-carousel-next]");
    const counter = hero.querySelector(".carousel-counter");
    let current = 0;
    let timerId = null;

    function setSlide(index) {
      current = ((index % totalSlides) + totalSlides) % totalSlides;
      hero.dataset.activeSlide = String(current);

      copySlides.forEach((el, i) => {
        el.setAttribute("aria-hidden", String(i !== current));
      });
      figureSlides.forEach((el, i) => {
        el.setAttribute("aria-hidden", String(i !== current));
      });
      dots.forEach((dot, i) => {
        if (i === current) {
          dot.setAttribute("aria-current", "true");
        } else {
          dot.removeAttribute("aria-current");
        }
      });
      if (counter) {
        counter.textContent = `0${current + 1} / 0${totalSlides}`;
      }
    }

    function stopAutoplay() {
      if (timerId !== null) {
        window.clearInterval(timerId);
        timerId = null;
      }
    }

    function startAutoplay() {
      stopAutoplay();
      if (reducedMotion.matches || document.hidden) return;
      timerId = window.setInterval(() => setSlide(current + 1), 6000);
    }

    dots.forEach((dot) => {
      dot.addEventListener("click", () => {
        setSlide(Number(dot.dataset.slideTo));
        startAutoplay();
      });
    });

    if (prevBtn) {
      prevBtn.addEventListener("click", () => {
        setSlide(current - 1);
        startAutoplay();
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener("click", () => {
        setSlide(current + 1);
        startAutoplay();
      });
    }

    hero.addEventListener("mouseenter", stopAutoplay);
    hero.addEventListener("mouseleave", startAutoplay);
    hero.addEventListener("focusin", stopAutoplay);
    hero.addEventListener("focusout", (event) => {
      if (!hero.contains(event.relatedTarget)) startAutoplay();
    });
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) stopAutoplay();
      else startAutoplay();
    });
    reducedMotion.addEventListener("change", () => {
      if (reducedMotion.matches) stopAutoplay();
      else startAutoplay();
    });

    let touchStartX = 0;
    hero.addEventListener(
      "touchstart",
      (event) => {
        touchStartX = event.changedTouches[0].clientX;
      },
      { passive: true },
    );
    hero.addEventListener(
      "touchend",
      (event) => {
        const dx = event.changedTouches[0].clientX - touchStartX;
        if (Math.abs(dx) > 48) {
          setSlide(dx < 0 ? current + 1 : current - 1);
          startAutoplay();
        }
      },
      { passive: true },
    );

    setSlide(0);
    startAutoplay();
  }
})();
