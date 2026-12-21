(() => {
  // Update footer year
  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  // 1. Subtle Neural-Particle Hero Canvas
  const canvas = document.getElementById("neural-canvas");
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (canvas && !prefersReducedMotion) {
    const ctx = canvas.getContext("2d");
    let width = 0;
    let height = 0;
    const nodes = [];
    const NODE_COUNT = 34;

    const resize = () => {
      const rect = canvas.parentElement.getBoundingClientRect();
      width = canvas.width = Math.max(1, Math.floor(rect.width));
      height = canvas.height = Math.max(1, Math.floor(rect.height));
    };

    const seed = () => {
      nodes.length = 0;
      for (let i = 0; i < NODE_COUNT; i++) {
        nodes.push({
          x: Math.random() * width,
          y: Math.random() * height,
          vx: (Math.random() - 0.5) * 0.28,
          vy: (Math.random() - 0.5) * 0.28,
          r: 1.2 + Math.random() * 1.4
        });
      }
    };

    const step = () => {
      ctx.clearRect(0, 0, width, height);
      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i];
        a.x += a.vx;
        a.y += a.vy;
        if (a.x < 0 || a.x > width) a.vx *= -1;
        if (a.y < 0 || a.y > height) a.vy *= -1;

        for (let j = i + 1; j < nodes.length; j++) {
          const b = nodes[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 130) {
            const alpha = (1 - dist / 130) * 0.2;
            ctx.strokeStyle = `rgba(94, 234, 212, ${alpha.toFixed(3)})`;
            ctx.lineWidth = 0.8;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }

        ctx.fillStyle = "rgba(148, 240, 224, 0.55)";
        ctx.beginPath();
        ctx.arc(a.x, a.y, a.r, 0, Math.PI * 2);
        ctx.fill();
      }
      requestAnimationFrame(step);
    };

    resize();
    seed();
    step();
    window.addEventListener("resize", () => {
      resize();
      seed();
    });
  }

  // 2. MRI Interactive Comparison Slider & Modes
  const mriCompare = document.getElementById("mri-compare");
  const mriTriple = document.getElementById("mri-triple");
  const mriSlider = document.getElementById("mri-slider");
  const mriLeftImg = document.getElementById("mri-img-left");
  const mriRightImg = document.getElementById("mri-img-right");
  const mriLeftLabel = document.getElementById("mri-label-left");
  const mriRightLabel = document.getElementById("mri-label-right");
  const mriModeBtns = document.querySelectorAll("[data-mri-mode]");

  const mriModes = {
    "us-vs-recon": {
      leftSrc: "assets/mri-undersampled.png",
      leftAlt: "Undersampled blurry knee MRI input",
      leftLabel: "Undersampled",
      rightSrc: "assets/mri-recon.jpg",
      rightAlt: "Diffusion model reconstructed knee MRI slice",
      rightLabel: "Diffusion Recon"
    },
    "recon-vs-gt": {
      leftSrc: "assets/mri-recon.jpg",
      leftAlt: "Diffusion model reconstructed knee MRI slice",
      leftLabel: "Diffusion Recon",
      rightSrc: "assets/mri-ground-truth.jpg",
      rightAlt: "Ground truth reference knee MRI slice",
      rightLabel: "Ground Truth"
    }
  };

  if (mriCompare && mriSlider) {
    const setSplit = (val) => {
      const clamped = Math.min(100, Math.max(0, Number(val)));
      mriCompare.style.setProperty("--split", `${clamped}%`);
      mriSlider.value = String(clamped);
    };

    mriSlider.addEventListener("input", (e) => setSplit(e.target.value));

    let dragging = false;
    const updateFromPointer = (clientX) => {
      const rect = mriCompare.getBoundingClientRect();
      const pct = ((clientX - rect.left) / rect.width) * 100;
      setSplit(pct);
    };

    mriCompare.addEventListener("pointerdown", (e) => {
      dragging = true;
      updateFromPointer(e.clientX);
    });
    window.addEventListener("pointermove", (e) => {
      if (dragging) updateFromPointer(e.clientX);
    });
    window.addEventListener("pointerup", () => {
      dragging = false;
    });

    mriModeBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const mode = btn.getAttribute("data-mri-mode");
        mriModeBtns.forEach((b) => {
          const active = b === btn;
          b.classList.toggle("is-active", active);
          b.setAttribute("aria-selected", String(active));
        });

        if (mode === "triple") {
          mriCompare.hidden = true;
          mriTriple.hidden = false;
          return;
        }

        const cfg = mriModes[mode];
        if (!cfg) return;
        mriTriple.hidden = true;
        mriCompare.hidden = false;
        mriLeftImg.src = cfg.leftSrc;
        mriLeftImg.alt = cfg.leftAlt;
        mriLeftLabel.textContent = cfg.leftLabel;
        mriRightImg.src = cfg.rightSrc;
        mriRightImg.alt = cfg.rightAlt;
        mriRightLabel.textContent = cfg.rightLabel;
        setSplit(50);
      });
    });
  }

  // 3. FastAI Interactive Frame Switcher
  const fastaiImg = document.getElementById("fastai-img");
  const fastaiReadout = document.getElementById("fastai-readout");
  const fastaiZoomBtn = document.getElementById("fastai-zoom-btn");
  const fastaiBtns = document.querySelectorAll("[data-fastai-frame]");

  const fastaiFrames = {
    good: {
      src: "assets/fastai-good.jpg",
      alt: "FastAI Toe-Off Analysis showing optimal sprint form metrics",
      title: "FastAI — Optimal Toe-Off Analysis",
      sub: "Knee Lift 108.3° · Torso -73.7° · Back Side Hip 154.5° · Front Arm 74.0°",
      rows: [
        ["Front Knee Lift", "108.3° · GOOD", "status-good"],
        ["Torso Angle", "-73.7° · GOOD", "status-good"],
        ["Back Side Hip", "154.5° · GOOD", "status-good"],
        ["Front Arm", "74.0° · GOOD", "status-good"]
      ]
    },
    diag: {
      src: "assets/fastai-diagnostics.jpg",
      alt: "FastAI Toe-Off Analysis highlighting torso lean and arm bend corrections",
      title: "FastAI — Form Diagnostics",
      sub: "Automated GOOD / POOR cues flagging forward torso lean (-117.6°) and arm bend (88.3°)",
      rows: [
        ["Front Knee Lift", "109.2° · GOOD", "status-good"],
        ["Torso Angle", "-117.6° · POOR", "status-poor"],
        ["Back Side Hip", "159.4° · GOOD", "status-good"],
        ["Front Arm", "88.3° · POOR", "status-poor"]
      ]
    }
  };
  let activeFastaiKey = "good";

  fastaiBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const key = btn.getAttribute("data-fastai-frame");
      const frame = fastaiFrames[key];
      if (!frame || !fastaiImg || !fastaiReadout) return;
      activeFastaiKey = key;

      fastaiBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle("is-active", active);
        b.setAttribute("aria-selected", String(active));
      });

      fastaiImg.src = frame.src;
      fastaiImg.alt = frame.alt;
      fastaiReadout.innerHTML = frame.rows
        .map(([label, value, cls]) => `<div class="readout-row"><span>${label}</span><strong class="${cls}">${value}</strong></div>`)
        .join("");
    });
  });

  // 4. Fullscreen Lightbox (Art Gallery + FastAI Zoom)
  const galleryItems = [
    {
      src: "assets/art-gits-brain-banner.jpg",
      title: "Ghost in the Shell — Neural Wireframe",
      sub: "Film Visual · “what we see now is like a dim image in a mirror”"
    },
    {
      src: "assets/art-gits-poster.jpg",
      title: "Ghost in the Shell",
      sub: "Illustrated Poster · Cybernetics & Identity"
    },
    {
      src: "assets/art-gits-interface.jpg",
      title: "Neural Interface",
      sub: "Ghost in the Shell (1995) · Production Still"
    },
    {
      src: "assets/art-gits-shell.jpg",
      title: "Opening the Shell",
      sub: "Ghost in the Shell (1995) · Production Still"
    },
    {
      src: "assets/art-fear-factory.jpg",
      title: "Soul of a New Machine",
      sub: "Fear Factory · Album (1992)"
    },
    {
      src: "assets/art-rust-in-peace.jpg",
      title: "Rust in Peace",
      sub: "Megadeth · Album (1990)"
    },
    {
      src: "assets/art-mgla.jpg",
      title: "Exercises in Futility",
      sub: "Mgła · Album (2015)"
    }
  ];

  const lightbox = document.getElementById("lightbox");
  const lightboxImg = document.getElementById("lightbox-img");
  const lightboxCaption = document.getElementById("lightbox-caption");
  const lightboxSub = document.getElementById("lightbox-sub");
  const lightboxClose = document.getElementById("lightbox-close");
  const lightboxPrev = document.getElementById("lightbox-prev");
  const lightboxNext = document.getElementById("lightbox-next");

  let activeList = galleryItems;
  let activeIndex = 0;
  let lastTrigger = null;

  const renderLightbox = () => {
    const item = activeList[activeIndex];
    if (!item) return;
    lightboxImg.src = item.src;
    lightboxImg.alt = item.title;
    lightboxCaption.textContent = item.title;
    lightboxSub.textContent = item.sub;
    const single = activeList.length <= 1;
    lightboxPrev.hidden = single;
    lightboxNext.hidden = single;
  };

  const openLightbox = (list, index, trigger) => {
    activeList = list;
    activeIndex = index;
    lastTrigger = trigger || null;
    renderLightbox();
    lightbox.hidden = false;
    document.body.style.overflow = "hidden";
    lightboxClose.focus();
  };

  const closeLightbox = () => {
    lightbox.hidden = true;
    document.body.style.overflow = "";
    if (lastTrigger) lastTrigger.focus();
  };

  const stepLightbox = (delta) => {
    if (activeList.length <= 1) return;
    activeIndex = (activeIndex + delta + activeList.length) % activeList.length;
    renderLightbox();
  };

  document.querySelectorAll("[data-lightbox-index]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const idx = Number(btn.getAttribute("data-lightbox-index"));
      openLightbox(galleryItems, idx, btn);
    });
  });

  if (fastaiZoomBtn) {
    fastaiZoomBtn.addEventListener("click", () => {
      const f = fastaiFrames[activeFastaiKey];
      openLightbox([{ src: f.src, title: f.title, sub: f.sub }], 0, fastaiZoomBtn);
    });
  }

  lightboxClose.addEventListener("click", closeLightbox);
  lightboxPrev.addEventListener("click", () => stepLightbox(-1));
  lightboxNext.addEventListener("click", () => stepLightbox(1));

  lightbox.addEventListener("click", (e) => {
    if (e.target === lightbox) closeLightbox();
  });

  document.addEventListener("keydown", (e) => {
    if (lightbox.hidden) return;
    if (e.key === "Escape") closeLightbox();
    if (e.key === "ArrowLeft") stepLightbox(-1);
    if (e.key === "ArrowRight") stepLightbox(1);
  });
})();
