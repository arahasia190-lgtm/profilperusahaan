(function () {
  const header = document.querySelector(".site-header");
  const progressBar = document.getElementById("scroll-progress");
  const menuToggle = document.getElementById("menu-toggle");
  const nav = document.getElementById("nav-utama");
  const navLinks = nav ? Array.from(nav.querySelectorAll(".nav-link")) : [];
  const allSections = Array.from(document.querySelectorAll("main > section[id]"));
  const yearEl = document.getElementById("tahun-sekarang");
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  // Peta seksi yang tidak punya item menu sendiri ke menu induknya
  const sectionToNavHref = {
    
  };

  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  // 1. Sticky Header, Reading Progress Bar & Scroll-Spy Presisi
  let scrollTicking = false;

  function setActiveNav(href) {
    navLinks.forEach(function (link) {
      link.classList.toggle("is-active", link.getAttribute("href") === href);
    });
  }

  function updateActiveNavByScroll() {
    if (allSections.length === 0 || navLinks.length === 0) return;

    const scrollTop = window.scrollY;
    const headerHeight = header ? header.offsetHeight : 0;
    const triggerLine = scrollTop + headerHeight + 96;
    const nearBottom =
      window.innerHeight + scrollTop >= document.documentElement.scrollHeight - 24;

    if (nearBottom) {
      setActiveNav("#kontak");
      return;
    }

    let currentId = allSections[0].id;
    for (let i = 0; i < allSections.length; i++) {
      if (allSections[i].offsetTop <= triggerLine) {
        currentId = allSections[i].id;
      } else {
        break;
      }
    }

    const activeHref = sectionToNavHref[currentId] || "#" + currentId;
    setActiveNav(activeHref);
  }

  function updateOnScroll() {
    const scrollTop = window.scrollY;

    if (header) {
      header.classList.toggle("is-scrolled", scrollTop > 12);
    }

    if (progressBar) {
      const scrollableHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      const ratio = scrollableHeight > 0 ? Math.min(1, scrollTop / scrollableHeight) : 0;
      progressBar.style.transform = "scaleX(" + ratio + ")";
    }

    updateActiveNavByScroll();
    scrollTicking = false;
  }

  function requestScrollUpdate() {
    if (!scrollTicking) {
      scrollTicking = true;
      window.requestAnimationFrame(updateOnScroll);
    }
  }

  updateOnScroll();
  window.addEventListener("scroll", requestScrollUpdate, { passive: true });
  window.addEventListener("resize", requestScrollUpdate, { passive: true });

  // 2. Kontrol Menu Mobile
  function setMenuState(isOpen) {
    if (!menuToggle || !nav) return;
    menuToggle.setAttribute("aria-expanded", String(isOpen));
    menuToggle.setAttribute(
      "aria-label",
      isOpen ? "Tutup menu navigasi" : "Buka menu navigasi"
    );
    nav.classList.toggle("is-open", isOpen);
  }

  if (menuToggle && nav) {
    menuToggle.addEventListener("click", function () {
      const expanded = menuToggle.getAttribute("aria-expanded") === "true";
      setMenuState(!expanded);
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && nav.classList.contains("is-open")) {
        setMenuState(false);
        menuToggle.focus();
      }
    });

    document.addEventListener("click", function (event) {
      if (
        nav.classList.contains("is-open") &&
        !nav.contains(event.target) &&
        !menuToggle.contains(event.target)
      ) {
        setMenuState(false);
      }
    });

    const desktopQuery = window.matchMedia("(min-width: 60rem)");
    desktopQuery.addEventListener("change", function (event) {
      if (event.matches && nav.classList.contains("is-open")) {
        setMenuState(false);
      }
    });
  }

  // 3. Smooth Scrolling dengan Offset Header
  document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
    anchor.addEventListener("click", function (event) {
      const targetId = anchor.getAttribute("href");
      if (!targetId || targetId === "#") return;

      const targetEl = document.querySelector(targetId);
      if (!targetEl) return;

      event.preventDefault();

      if (nav && nav.classList.contains("is-open")) {
        setMenuState(false);
      }

      const headerOffset = header ? header.offsetHeight : 0;
      const targetTop =
        targetId === "#beranda"
          ? 0
          : targetEl.getBoundingClientRect().top + window.scrollY - headerOffset;

      window.scrollTo({
        top: Math.max(0, targetTop),
        behavior: prefersReducedMotion.matches ? "auto" : "smooth",
      });

      if (window.location.hash !== targetId) {
        history.pushState(null, "", targetId);
      }
    });
  });

  // 4. Tab Interaktif Penjelajah Ekosistem (Seksi 01)
  const ecoTabs = Array.from(document.querySelectorAll(".eco-tab"));
  const ecoPanels = Array.from(document.querySelectorAll(".eco-panel"));

  function activateEcoTab(selectedTab) {
    const targetPanelId = selectedTab.getAttribute("aria-controls");

    ecoTabs.forEach(function (tab) {
      const isSelected = tab === selectedTab;
      tab.classList.toggle("is-selected", isSelected);
      tab.setAttribute("aria-selected", String(isSelected));
    });

    ecoPanels.forEach(function (panel) {
      const isMatch = panel.id === targetPanelId;
      panel.classList.toggle("is-active", isMatch);
      panel.hidden = !isMatch;
    });
  }

  ecoTabs.forEach(function (tab, index) {
    tab.addEventListener("click", function () {
      activateEcoTab(tab);
    });

    tab.addEventListener("keydown", function (event) {
      let nextIndex = null;
      if (event.key === "ArrowRight") nextIndex = (index + 1) % ecoTabs.length;
      if (event.key === "ArrowLeft") nextIndex = (index - 1 + ecoTabs.length) % ecoTabs.length;
      if (nextIndex !== null) {
        event.preventDefault();
        ecoTabs[nextIndex].focus();
        activateEcoTab(ecoTabs[nextIndex]);
      }
    });
  });

  // 5. Scroll Reveal (One-Shot)
  const revealItems = Array.from(document.querySelectorAll(".reveal"));
  if (prefersReducedMotion.matches || !("IntersectionObserver" in window)) {
    revealItems.forEach(function (el) {
      el.classList.add("is-visible");
    });
  } else if (revealItems.length > 0) {
    const revealObserver = new IntersectionObserver(
      function (entries, observer) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );

    revealItems.forEach(function (el) {
      revealObserver.observe(el);
    });
  }

  // 6. Tombol Salin Kontak (Email & WhatsApp)
  document.querySelectorAll(".copy-btn").forEach(function (btn) {
    let resetTimer = null;

    btn.addEventListener("click", function () {
      const value = btn.getAttribute("data-copy");
      if (!value) return;

      function showCopiedState() {
        btn.textContent = "Tersalin";
        btn.classList.add("is-copied");
        clearTimeout(resetTimer);
        resetTimer = setTimeout(function () {
          btn.textContent = "Salin";
          btn.classList.remove("is-copied");
        }, 2000);
      }

      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(value).then(showCopiedState);
      } else {
        const tempInput = document.createElement("textarea");
        tempInput.value = value;
        tempInput.setAttribute("readonly", "");
        tempInput.style.position = "absolute";
        tempInput.style.left = "-9999px";
        document.body.appendChild(tempInput);
        tempInput.select();
        document.execCommand("copy");
        document.body.removeChild(tempInput);
        showCopiedState();
      }
    });
  });
})();