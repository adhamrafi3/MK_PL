document.addEventListener("DOMContentLoaded", () => {
  // Mobile navigation toggle
  const menuToggle = document.querySelector(".menu-toggle");
  const mobileNav = document.getElementById("mobile-nav");

  if (menuToggle && mobileNav) {
    const closeMenu = () => {
      mobileNav.hidden = true;
      menuToggle.setAttribute("aria-expanded", "false");
    };

    menuToggle.addEventListener("click", () => {
      const isOpen = !mobileNav.hidden;
      mobileNav.hidden = isOpen;
      menuToggle.setAttribute("aria-expanded", String(!isOpen));
    });

    mobileNav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", closeMenu);
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && !mobileNav.hidden) {
        closeMenu();
        menuToggle.focus();
      }
    });
  }

  // Scroll progress bar, header shadow & back-to-top button
  const header = document.querySelector(".site-header");
  const scrollProgress = document.querySelector(".scroll-progress");
  const backToTop = document.querySelector(".back-to-top");

  const updateScrollUI = () => {
    const scrollY = window.scrollY || window.pageYOffset;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = docHeight > 0 ? Math.min(100, (scrollY / docHeight) * 100) : 0;

    if (scrollProgress) {
      scrollProgress.style.width = `${progress}%`;
    }
    if (header) {
      header.classList.toggle("is-scrolled", scrollY > 12);
    }
    if (backToTop) {
      backToTop.classList.toggle("is-visible", scrollY > 420);
    }
  };

  window.addEventListener("scroll", updateScrollUI, { passive: true });
  updateScrollUI();

  if (backToTop) {
    backToTop.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  // Active nav link on scroll
  const navLinks = Array.from(document.querySelectorAll(".site-nav a[href^='#']"));
  const trackedSections = navLinks
    .map((link) => document.querySelector(link.getAttribute("href")))
    .filter(Boolean);

  if ("IntersectionObserver" in window && trackedSections.length > 0) {
    const navObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = `#${entry.target.id}`;
          navLinks.forEach((link) => {
            link.classList.toggle("is-active", link.getAttribute("href") === id);
          });
        });
      },
      { rootMargin: "-35% 0px -55% 0px" }
    );

    trackedSections.forEach((section) => navObserver.observe(section));
  }

  // Scroll-triggered reveal animations
  const revealGroups = [
    ".highlight-item",
    ".section-header",
    ".about-narrative",
    ".pillar-card",
    ".timeline-card",
    ".matter-card",
    ".credentials-grid .card",
    ".contact-info",
    ".contact-form",
  ];

  const revealTargets = [];
  revealGroups.forEach((selector) => {
    document.querySelectorAll(selector).forEach((el, index) => {
      el.classList.add("reveal");
      el.style.setProperty("--reveal-delay", `${Math.min(index, 5) * 65}ms`);
      revealTargets.push(el);
    });
  });

  if ("IntersectionObserver" in window) {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );

    revealTargets.forEach((el) => revealObserver.observe(el));
  } else {
    revealTargets.forEach((el) => el.classList.add("is-visible"));
  }

  // Selected Matters category filter with subtle entrance animation
  const filterButtons = document.querySelectorAll(".filter-btn");
  const matterCards = document.querySelectorAll("#matters-grid .matter-card");

  filterButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const filter = button.dataset.filter;

      filterButtons.forEach((btn) => {
        const active = btn === button;
        btn.classList.toggle("is-active", active);
        btn.setAttribute("aria-selected", String(active));
      });

      let visibleIndex = 0;
      matterCards.forEach((card) => {
        const matches = filter === "all" || card.dataset.category === filter;
        card.classList.remove("is-filtering-in");
        card.hidden = !matches;

        if (matches) {
          card.classList.add("is-visible");
          // Force reflow so filter animation replays cleanly on repeated clicks
          void card.offsetWidth;
          card.style.animationDelay = `${Math.min(visibleIndex, 5) * 45}ms`;
          card.classList.add("is-filtering-in");
          visibleIndex += 1;
        }
      });
    });
  });

  // Copy contact value buttons
  document.querySelectorAll(".copy-btn").forEach((button) => {
    button.addEventListener("click", async () => {
      const value = button.dataset.copy;
      if (!value) return;

      const originalLabel = button.textContent;
      try {
        if (navigator.clipboard && window.isSecureContext) {
          await navigator.clipboard.writeText(value);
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
        }
        button.textContent = "Copied";
      } catch {
        button.textContent = "Error";
      }

      setTimeout(() => {
        button.textContent = originalLabel;
      }, 1800);
    });
  });

  // Quick Note mailto composer
  const contactForm = document.getElementById("contact-form");
  const formStatus = document.getElementById("form-status");

  if (contactForm) {
    contactForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const formData = new FormData(contactForm);
      const name = String(formData.get("name") || "").trim();
      const org = String(formData.get("org") || "").trim();
      const subject = String(formData.get("subject") || "").trim();
      const message = String(formData.get("message") || "").trim();

      const senderLine = org ? `${name} (${org})` : name;
      const body = `Hi Minaz,\n\n${message}\n\nBest regards,\n${senderLine}`;
      const mailtoUrl =
        `mailto:minazkhan08@gmail.com` +
        `?subject=${encodeURIComponent(subject)}` +
        `&body=${encodeURIComponent(body)}`;

      if (formStatus) {
        formStatus.textContent = "Opening your email client with your drafted message...";
      }
      window.location.href = mailtoUrl;
    });
  }

  // Footer year
  const yearEl = document.getElementById("year");
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }
});
