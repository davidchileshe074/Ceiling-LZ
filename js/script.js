document.addEventListener("DOMContentLoaded", () => {
  const body = document.body;
  const preloader = document.getElementById("preloader");
  const siteHeader = document.getElementById("site-header");
  const progressBar = document.getElementById("scroll-progress");
  const backToTop = document.getElementById("back-to-top");

  const menuToggle = document.getElementById("menu-toggle");
  const mobileMenu = document.getElementById("mobile-menu");
  const menuOpenIcon = document.getElementById("menu-open-icon");
  const menuCloseIcon = document.getElementById("menu-close-icon");
  const navLinks = document.querySelectorAll(".nav-link");
  const mobileLinks = document.querySelectorAll(".mobile-link");

  const revealElements = document.querySelectorAll(".reveal");
  const counters = document.querySelectorAll(".counter");
  const yearEl = document.getElementById("current-year");

  const filterButtons = document.querySelectorAll(".filter-btn");
  const galleryGrid = document.getElementById("gallery-grid");
  const galleryMeta = document.getElementById("gallery-meta");
  const gallerySearch = document.getElementById("gallery-search");
  const gallerySort = document.getElementById("gallery-sort");
  const layoutMasonry = document.getElementById("layout-masonry");
  const layoutGrid = document.getElementById("layout-grid");
  const shuffleGallery = document.getElementById("shuffle-gallery");
  const loadMoreGallery = document.getElementById("load-more-gallery");

  const lightbox = document.getElementById("lightbox");
  const lightboxImage = document.getElementById("lightbox-image");
  const lightboxCaption = document.getElementById("lightbox-caption");
  const lightboxCounter = document.getElementById("lightbox-counter");
  const lightboxClose = document.getElementById("lightbox-close");
  const lightboxPrev = document.getElementById("lightbox-prev");
  const lightboxNext = document.getElementById("lightbox-next");

  const faqQuestions = document.querySelectorAll(".faq-question");

  const testimonialTrack = document.getElementById("testimonial-track");
  const testimonialSlides = document.querySelectorAll(".testimonial-slide");
  const dotsContainer = document.getElementById("testimonial-dots");
  const prevButton = document.getElementById("prev-testimonial");
  const nextButton = document.getElementById("next-testimonial");

  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }

  window.addEventListener("load", () => {
    setTimeout(() => {
      preloader.classList.add("opacity-0");
      setTimeout(() => {
        preloader.style.display = "none";
      }, 700);
    }, 420);
  });

  const handleScrollUI = () => {
    const scrollY = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = docHeight > 0 ? (scrollY / docHeight) * 100 : 0;

    if (progressBar) {
      progressBar.style.width = `${progress}%`;
    }

    if (scrollY > 24) {
      siteHeader.classList.add("scrolled");
    } else {
      siteHeader.classList.remove("scrolled");
    }

    if (backToTop) {
      backToTop.classList.toggle("visible", scrollY > 420);
    }
  };

  handleScrollUI();
  window.addEventListener("scroll", handleScrollUI);

  if (backToTop) {
    backToTop.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  const closeMobileMenu = () => {
    mobileMenu.classList.add("hidden");
    menuOpenIcon.classList.remove("hidden");
    menuCloseIcon.classList.add("hidden");
    menuToggle.setAttribute("aria-expanded", "false");
  };

  if (menuToggle) {
    menuToggle.addEventListener("click", () => {
      const isOpen = !mobileMenu.classList.contains("hidden");
      if (isOpen) {
        closeMobileMenu();
      } else {
        mobileMenu.classList.remove("hidden");
        menuOpenIcon.classList.add("hidden");
        menuCloseIcon.classList.remove("hidden");
        menuToggle.setAttribute("aria-expanded", "true");
      }
    });
  }

  mobileLinks.forEach((link) => {
    link.addEventListener("click", closeMobileMenu);
  });

  const revealObserver =
    "IntersectionObserver" in window
      ? new IntersectionObserver(
          (entries, observer) => {
            entries.forEach((entry) => {
              if (entry.isIntersecting) {
                entry.target.classList.add("visible");
                observer.unobserve(entry.target);
              }
            });
          },
          { threshold: 0.16 }
        )
      : null;

  const observeReveal = (element) => {
    if (!element) {
      return;
    }
    if (!revealObserver) {
      element.classList.add("visible");
      return;
    }
    revealObserver.observe(element);
  };

  revealElements.forEach((element) => observeReveal(element));

  const animateCount = (counter) => {
    const target = Number(counter.getAttribute("data-target") || "0");
    const duration = 1400;
    const startTime = performance.now();

    const update = (now) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      counter.textContent = String(Math.floor(eased * target));
      if (progress < 1) {
        requestAnimationFrame(update);
      }
    };

    requestAnimationFrame(update);
  };

  const counterObserver =
    "IntersectionObserver" in window
      ? new IntersectionObserver(
          (entries, observer) => {
            entries.forEach((entry) => {
              if (entry.isIntersecting) {
                animateCount(entry.target);
                observer.unobserve(entry.target);
              }
            });
          },
          { threshold: 0.5 }
        )
      : null;

  counters.forEach((counter) => {
    if (!counterObserver) {
      animateCount(counter);
      return;
    }
    counterObserver.observe(counter);
  });

  const categoryPalette = [
    ["gypsum", "commercial"],
    ["pvc", "residential"],
    ["office", "commercial"],
    ["decorative", "residential"],
    ["repair", "residential"],
    ["commercial", "office"],
    ["residential", "decorative"],
    ["office", "repair"]
  ];

  const titleFromFile = (filename) => {
    const clean = filename.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " ").replace(/\s+/g, " ").trim();
    if (/^\d+$/.test(clean)) {
      return `Ceiling Project ${clean.slice(-4)}`;
    }
    return clean
      .split(" ")
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(" ");
  };

  const categoryFromFile = (filename, index) => {
    const lower = filename.toLowerCase();
    if (lower.includes("tile")) return ["pvc", "commercial"];
    if (lower.includes("office")) return ["office", "commercial"];
    if (lower.includes("3d-rendering")) return ["decorative", "residential"];
    if (lower.includes("black-and-white")) return ["gypsum", "office"];
    if (lower.includes("hotel")) return ["decorative", "commercial"];
    return categoryPalette[index % categoryPalette.length];
  };

  const baseGalleryImages = Array.isArray(window.galleryManifest) ? window.galleryManifest : [];
  const galleryData = baseGalleryImages.map((filename, index) => ({
    id: `${filename}-${index}`,
    filename,
    src: `gallery/${filename}`,
    title: titleFromFile(filename),
    categories: categoryFromFile(filename, index),
    order: index
  }));

  const state = {
    filter: "all",
    search: "",
    sort: "newest",
    visibleCount: 12,
    layout: "masonry",
    currentFiltered: [],
    lightboxIndex: 0
  };

  const escapeHtml = (value) =>
    value
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;");

  const applySort = (items) => {
    const sorted = [...items];
    if (state.sort === "name") {
      sorted.sort((a, b) => a.title.localeCompare(b.title));
    } else if (state.sort === "oldest") {
      sorted.sort((a, b) => a.order - b.order);
    } else {
      sorted.sort((a, b) => b.order - a.order);
    }
    return sorted;
  };

  const openLightbox = (index) => {
    if (!state.currentFiltered.length || !lightbox || !lightboxImage) {
      return;
    }
    state.lightboxIndex = (index + state.currentFiltered.length) % state.currentFiltered.length;
    const current = state.currentFiltered[state.lightboxIndex];
    lightboxImage.src = current.src;
    lightboxImage.alt = current.title;
    if (lightboxCaption) {
      lightboxCaption.textContent = `${current.title} - ${current.categories.join(", ")}`;
    }
    if (lightboxCounter) {
      lightboxCounter.textContent = `${state.lightboxIndex + 1} / ${state.currentFiltered.length}`;
    }
    lightbox.classList.remove("hidden");
    body.classList.add("no-scroll");
  };

  const moveLightbox = (step) => {
    openLightbox(state.lightboxIndex + step);
  };

  const closeLightbox = () => {
    if (!lightbox) {
      return;
    }
    lightbox.classList.add("hidden");
    body.classList.remove("no-scroll");
  };

  const renderGallery = () => {
    if (!galleryGrid) {
      return;
    }

    const query = state.search.toLowerCase().trim();
    const filtered = galleryData.filter((item) => {
      const inCategory = state.filter === "all" || item.categories.includes(state.filter);
      const inSearch =
        query.length === 0 ||
        item.title.toLowerCase().includes(query) ||
        item.filename.toLowerCase().includes(query) ||
        item.categories.join(" ").toLowerCase().includes(query);
      return inCategory && inSearch;
    });

    const sorted = applySort(filtered);
    state.currentFiltered = sorted;

    const visibleItems = sorted.slice(0, state.visibleCount);

    if (!visibleItems.length) {
      galleryGrid.innerHTML = `<div class="glass-panel p-6"><p class="text-sm text-slate-200">No images match this filter. Try another category or search.</p></div>`;
      if (galleryMeta) {
        galleryMeta.textContent = "Showing 0 projects";
      }
      if (loadMoreGallery) {
        loadMoreGallery.classList.add("hidden");
      }
      return;
    }

    galleryGrid.innerHTML = visibleItems
      .map(
        (item, index) => `
          <figure class="gallery-item reveal" data-index="${index}">
            <img loading="lazy" src="${escapeHtml(item.src)}" alt="${escapeHtml(item.title)}" class="gallery-image">
            <figcaption>
              ${escapeHtml(item.title)}
              <span class="gallery-category">${escapeHtml(item.categories[0])}</span>
            </figcaption>
          </figure>
        `
      )
      .join("");

    galleryGrid.querySelectorAll(".gallery-item").forEach((itemEl) => {
      observeReveal(itemEl);
      itemEl.addEventListener("click", () => {
        const index = Number(itemEl.getAttribute("data-index") || "0");
        openLightbox(index);
      });
    });

    if (galleryMeta) {
      galleryMeta.textContent = `Showing ${visibleItems.length} of ${sorted.length} projects`;
    }

    if (loadMoreGallery) {
      const canLoadMore = visibleItems.length < sorted.length;
      loadMoreGallery.classList.toggle("hidden", !canLoadMore);
    }
  };

  filterButtons.forEach((button) => {
    button.addEventListener("click", () => {
      state.filter = button.dataset.filter || "all";
      state.visibleCount = 12;
      filterButtons.forEach((btn) => btn.classList.remove("active"));
      button.classList.add("active");
      renderGallery();
    });
  });

  if (gallerySearch) {
    gallerySearch.addEventListener("input", (event) => {
      state.search = event.target.value || "";
      state.visibleCount = 12;
      renderGallery();
    });
  }

  if (gallerySort) {
    gallerySort.addEventListener("change", (event) => {
      state.sort = event.target.value || "newest";
      renderGallery();
    });
  }

  const setLayout = (layout) => {
    state.layout = layout;
    if (!galleryGrid) {
      return;
    }
    const useGrid = layout === "grid";
    galleryGrid.classList.toggle("gallery-grid-layout", useGrid);
    layoutMasonry?.classList.toggle("active", !useGrid);
    layoutGrid?.classList.toggle("active", useGrid);
  };

  layoutMasonry?.addEventListener("click", () => setLayout("masonry"));
  layoutGrid?.addEventListener("click", () => setLayout("grid"));

  if (shuffleGallery) {
    shuffleGallery.addEventListener("click", () => {
      for (let index = galleryData.length - 1; index > 0; index -= 1) {
        const swapIndex = Math.floor(Math.random() * (index + 1));
        [galleryData[index].order, galleryData[swapIndex].order] = [galleryData[swapIndex].order, galleryData[index].order];
      }
      state.sort = "newest";
      if (gallerySort) {
        gallerySort.value = "newest";
      }
      renderGallery();
    });
  }

  if (loadMoreGallery) {
    loadMoreGallery.addEventListener("click", () => {
      state.visibleCount += 9;
      renderGallery();
    });
  }

  setLayout("masonry");
  renderGallery();

  if (lightboxClose) {
    lightboxClose.addEventListener("click", closeLightbox);
  }
  lightboxPrev?.addEventListener("click", () => moveLightbox(-1));
  lightboxNext?.addEventListener("click", () => moveLightbox(1));

  if (lightbox) {
    lightbox.addEventListener("click", (event) => {
      if (event.target === lightbox) {
        closeLightbox();
      }
    });
  }

  document.addEventListener("keydown", (event) => {
    const isLightboxOpen = lightbox && !lightbox.classList.contains("hidden");
    if (event.key === "Escape" && isLightboxOpen) {
      closeLightbox();
      return;
    }
    if (!isLightboxOpen) {
      return;
    }
    if (event.key === "ArrowRight") {
      moveLightbox(1);
    } else if (event.key === "ArrowLeft") {
      moveLightbox(-1);
    }
  });

  faqQuestions.forEach((question) => {
    question.addEventListener("click", () => {
      const parent = question.closest(".faq-item");
      const isOpen = parent.classList.contains("open");

      faqQuestions.forEach((item) => {
        const container = item.closest(".faq-item");
        container.classList.remove("open");
        item.setAttribute("aria-expanded", "false");
      });

      if (!isOpen) {
        parent.classList.add("open");
        question.setAttribute("aria-expanded", "true");
      }
    });
  });

  let currentSlide = 0;
  let autoPlay = null;

  const createDots = () => {
    if (!dotsContainer) {
      return;
    }
    testimonialSlides.forEach((_, index) => {
      const dot = document.createElement("button");
      dot.className = `slider-dot${index === 0 ? " active" : ""}`;
      dot.setAttribute("aria-label", `Go to testimonial ${index + 1}`);
      dot.addEventListener("click", () => {
        goToSlide(index);
        restartAutoplay();
      });
      dotsContainer.appendChild(dot);
    });
  };

  const updateDots = () => {
    const dots = dotsContainer ? dotsContainer.querySelectorAll(".slider-dot") : [];
    dots.forEach((dot, index) => {
      dot.classList.toggle("active", index === currentSlide);
    });
  };

  const goToSlide = (index) => {
    if (!testimonialTrack || !testimonialSlides.length) {
      return;
    }
    currentSlide = (index + testimonialSlides.length) % testimonialSlides.length;
    testimonialTrack.style.transform = `translateX(-${currentSlide * 100}%)`;
    updateDots();
  };

  const nextSlide = () => goToSlide(currentSlide + 1);
  const prevSlide = () => goToSlide(currentSlide - 1);

  const restartAutoplay = () => {
    if (autoPlay) {
      clearInterval(autoPlay);
    }
    autoPlay = setInterval(nextSlide, 5000);
  };

  if (testimonialSlides.length > 0) {
    createDots();
    restartAutoplay();
  }

  nextButton?.addEventListener("click", () => {
    nextSlide();
    restartAutoplay();
  });

  prevButton?.addEventListener("click", () => {
    prevSlide();
    restartAutoplay();
  });

  const sections = document.querySelectorAll("section[id]");
  const activateNav = () => {
    let currentId = "";
    const offset = window.innerHeight * 0.28;

    sections.forEach((section) => {
      const rect = section.getBoundingClientRect();
      if (rect.top <= offset && rect.bottom >= offset) {
        currentId = section.id;
      }
    });

    navLinks.forEach((link) => {
      const target = link.getAttribute("href")?.replace("#", "");
      link.classList.toggle("active", Boolean(target && target === currentId));
    });
  };

  activateNav();
  window.addEventListener("scroll", activateNav);
});
