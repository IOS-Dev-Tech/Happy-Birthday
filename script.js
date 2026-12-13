/* For Derinsola — interactions */
(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- petals ---------- */
  (function petals() {
    if (reduceMotion) return;
    var layer = document.getElementById("petals");
    if (!layer) return;
    var count = window.innerWidth < 700 ? 10 : 18;

    for (var i = 0; i < count; i++) {
      var p = document.createElement("span");
      p.className = "petal";
      var size = 8 + Math.random() * 9;
      p.style.left = Math.random() * 100 + "vw";
      p.style.width = size + "px";
      p.style.height = size * 1.32 + "px";
      p.style.opacity = (0.22 + Math.random() * 0.3).toFixed(2);
      p.style.animationDuration = (13 + Math.random() * 14).toFixed(1) + "s";
      p.style.animationDelay = (-Math.random() * 22).toFixed(1) + "s";
      p.style.setProperty("--drift", (Math.random() * 26 - 13).toFixed(1) + "vw");
      layer.appendChild(p);
    }
  })();

  /* ---------- reveal on scroll ---------- */
  var revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && !reduceMotion) {
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            io.unobserve(entry.target);
          }
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.12 }
    );
    revealEls.forEach(function (el, i) {
      el.style.transitionDelay = Math.min(i % 6, 5) * 70 + "ms";
      io.observe(el);
    });
  } else {
    revealEls.forEach(function (el) {
      el.classList.add("is-visible");
    });
  }

  /* ---------- scroll progress ---------- */
  var bar = document.getElementById("progressBar");
  if (bar) {
    var ticking = false;
    var update = function () {
      var h = document.documentElement;
      var max = h.scrollHeight - h.clientHeight;
      var pct = max > 0 ? h.scrollTop / max : 0;
      bar.style.transform = "scaleX(" + pct + ")";
      ticking = false;
    };
    window.addEventListener(
      "scroll",
      function () {
        if (!ticking) {
          ticking = true;
          window.requestAnimationFrame(update);
        }
      },
      { passive: true }
    );
    update();
  }

  /* ---------- gallery ---------- */
  var media = window.BIRTHDAY_MEDIA || { photos: [], videos: [] };
  var grid = document.getElementById("photoGrid");
  var section = document.getElementById("moments");
  var videoWrap = document.getElementById("videoWrap");
  var videoGrid = document.getElementById("videoGrid");
  var lightbox = document.getElementById("lightbox");
  var lightboxImg = document.getElementById("lightboxImg");
  var lightboxClose = document.getElementById("lightboxClose");

  if (grid && media.photos.length) {
    media.photos.forEach(function (src, i) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "photo";
      btn.setAttribute("aria-label", "Open photo " + (i + 1));

      var img = document.createElement("img");
      img.src = src;
      img.alt = "Derinsola — favourite moment " + (i + 1);
      img.loading = i > 1 ? "lazy" : "eager";
      img.decoding = "async";

      btn.appendChild(img);
      btn.addEventListener("click", function () {
        openLightbox(src, img.alt);
      });
      grid.appendChild(btn);
    });
  }

  if (videoGrid && media.videos.length) {
    media.videos.forEach(function (src, i) {
      var fig = document.createElement("figure");
      fig.className = "video-card";

      var video = document.createElement("video");
      video.src = src;
      video.preload = "metadata";
      video.playsInline = true;
      video.controls = true;
      video.setAttribute("aria-label", "Video " + (i + 1));

      var badge = document.createElement("span");
      badge.className = "video-card__num";
      badge.textContent = String(i + 1).padStart(2, "0");

      video.addEventListener("play", function () {
        fig.classList.add("is-playing");
      });
      video.addEventListener("pause", function () {
        if (video.currentTime === 0) fig.classList.remove("is-playing");
      });

      fig.appendChild(video);
      fig.appendChild(badge);
      videoGrid.appendChild(fig);
    });
  }

  if (section && (media.photos.length || media.videos.length)) {
    section.hidden = false;
  }
  if (videoWrap && media.videos.length) {
    videoWrap.hidden = false;
  }

  function openLightbox(src, alt) {
    if (!lightbox || !lightboxImg) return;
    lightboxImg.src = src;
    lightboxImg.alt = alt || "";
    if (typeof lightbox.showModal === "function") {
      lightbox.showModal();
    } else {
      lightbox.setAttribute("open", "");
    }
  }

  function closeLightbox() {
    if (!lightbox) return;
    if (typeof lightbox.close === "function") lightbox.close();
    else lightbox.removeAttribute("open");
    if (lightboxImg) lightboxImg.removeAttribute("src");
  }

  if (lightbox) {
    lightbox.addEventListener("click", function (e) {
      if (e.target === lightbox) closeLightbox();
    });
    lightbox.addEventListener("cancel", function (e) {
      e.preventDefault();
      closeLightbox();
    });
  }
  if (lightboxClose) lightboxClose.addEventListener("click", closeLightbox);

  /* ---------- lazy soundtrack embeds ---------- */
  var embeds = document.querySelectorAll(".song__embed[data-src]");
  function loadEmbed(box) {
    if (box.querySelector("iframe")) return;
    var frame = document.createElement("iframe");
    frame.src = box.getAttribute("data-src");
    frame.title = "Spotify player";
    frame.loading = "lazy";
    frame.allow = "autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture";
    frame.setAttribute("allowfullscreen", "");
    box.appendChild(frame);
  }

  if (embeds.length) {
    if ("IntersectionObserver" in window) {
      var eio = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              loadEmbed(entry.target);
              eio.unobserve(entry.target);
            }
          });
        },
        { rootMargin: "200px" }
      );
      embeds.forEach(function (box) {
        eio.observe(box);
      });
    } else {
      embeds.forEach(loadEmbed);
    }
  }

  /* ---------- wish + candle ---------- */
  var cake = document.getElementById("cake");
  var wishBtn = document.getElementById("wishBtn");
  var wishMsg = document.getElementById("wishMsg");
  var messages = [
    "Wish received. I hope it finds you fast. 🕯️",
    "It’s already on its way, my love. ✨",
    "Whatever you wished for — I’m praying for it too. ❤️",
    "Blown out. Now let the year be soft with you. 🌸"
  ];
  var wishIndex = 0;

  if (wishBtn) {
    wishBtn.addEventListener("click", function () {
      if (cake) cake.classList.add("blown");
      wishBtn.textContent = "the candle is out";
      wishBtn.disabled = true;
      if (wishMsg) wishMsg.textContent = messages[0];
      confettiBurst();
      if (section && media.photos.length) {
        /* gentle scroll hint after a beat */
        window.setTimeout(function () {
          wishBtn.textContent = "one more?";
          wishBtn.disabled = false;
          wishBtn.onclick = function () {
            wishIndex = (wishIndex + 1) % messages.length;
            if (wishMsg) wishMsg.textContent = messages[wishIndex];
            confettiBurst();
          };
        }, 4200);
      }
    });
  }

  /* ---------- confetti ---------- */
  var canvas = document.getElementById("confetti");
  var ctx = canvas && canvas.getContext ? canvas.getContext("2d") : null;
  var bits = [];
  var rafId = 0;

  function resizeCanvas() {
    if (!canvas) return;
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(window.innerWidth * dpr);
    canvas.height = Math.floor(window.innerHeight * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function confettiBurst() {
    if (!ctx || reduceMotion) return;
    var colors = ["#c87880", "#e7d3ac", "#c6a15b", "#f6dedd", "#9d5560", "#fffaf6"];
    for (var i = 0; i < 90; i++) {
      bits.push({
        x: window.innerWidth / 2 + (Math.random() - 0.5) * 260,
        y: window.innerHeight * 0.62 + (Math.random() - 0.5) * 80,
        vx: (Math.random() - 0.5) * 9,
        vy: -6 - Math.random() * 9,
        g: 0.16 + Math.random() * 0.1,
        w: 4 + Math.random() * 6,
        h: 6 + Math.random() * 8,
        rot: Math.random() * Math.PI,
        vr: (Math.random() - 0.5) * 0.3,
        color: colors[(Math.random() * colors.length) | 0],
        life: 1
      });
    }
    if (!rafId) rafId = window.requestAnimationFrame(tickConfetti);
  }

  function tickConfetti() {
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    for (var i = bits.length - 1; i >= 0; i--) {
      var b = bits[i];
      b.vy += b.g;
      b.vx *= 0.995;
      b.x += b.vx;
      b.y += b.vy;
      b.rot += b.vr;
      b.life -= 0.006;

      if (b.y > window.innerHeight + 40 || b.life <= 0) {
        bits.splice(i, 1);
        continue;
      }
      ctx.save();
      ctx.globalAlpha = Math.max(b.life, 0);
      ctx.translate(b.x, b.y);
      ctx.rotate(b.rot);
      ctx.fillStyle = b.color;
      ctx.fillRect(-b.w / 2, -b.h / 2, b.w, b.h);
      ctx.restore();
    }
    if (bits.length) {
      rafId = window.requestAnimationFrame(tickConfetti);
    } else {
      rafId = 0;
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    }
  }

  if (canvas) {
    resizeCanvas();
    window.addEventListener("resize", resizeCanvas);
  }

  /* ---------- pause offscreen videos ---------- */
  if ("IntersectionObserver" in window) {
    var vio = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting && !entry.target.paused) entry.target.pause();
        });
      },
      { threshold: 0.05 }
    );
    var vids = document.querySelectorAll(".video-card video");
    for (var i = 0; i < vids.length; i++) vio.observe(vids[i]);
  }
})();
