/* Project tiles, photo grids, before/after slider, day/night switch and the
   full-screen gallery. Photos come from SITE.projects in config.js. */
(function () {
  "use strict";
  var S = window.SITE, U = window.SITE_UTIL, lang = U.lang, AR = U.AR;
  // folders in config.js are relative to the site root; Arabic pages live one level down
  Object.keys(S.projects || {}).forEach(function (k) { var p = S.projects[k]; if (p.folder && !/^(\.\.\/|\/|https?:)/.test(p.folder)) p.folder = (AR ? "../" : "") + p.folder; });

  var L = AR
    ? { photos: " صور", day: "نهار", night: "ليل", before: "قبل", after: "بعد", ba: "قبل / بعد", drag: "اسحب للمقارنة بين قبل وبعد", open: "افتح الصورة: ", showNight: "اعرض صورة الليل", close: "إغلاق", prev: "السابق", next: "التالي", photo: "صورة ", none: "لا توجد صور في هذا القسم بعد." }
    : { photos: " photos", day: "Day", night: "Night", before: "Before", after: "After", ba: "Before / after", drag: "Drag to compare before and after", open: "Open photo: ", showNight: "Show the night photo", close: "Close gallery", prev: "Previous photo", next: "Next photo", photo: "Photo ", none: "No photos in this category yet." };

  function esc(s) { return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;"); }
  function item(key, ph) {
    var p = S.projects[key];
    return { src: p.folder + ph.file, night: ph.night ? p.folder + ph.night : "", before: ph.before ? p.folder + ph.before : "",
      alt: p.title[lang], title: p.title[lang] };
  }
  function list(key, files) {
    var p = S.projects[key]; if (!p) return [];
    var photos = p.photos.filter(function (ph) { return !files || files.indexOf(ph.file) > -1; });
    if (files) photos.sort(function (a, b) { return files.indexOf(a.file) - files.indexOf(b.file); });   // keep the order asked for
    return photos.map(function (ph) { return item(key, ph); });
  }
  function all() { return Object.keys(S.projects).reduce(function (a, k) { return a.concat(list(k)); }, []); }

  function baHTML(it) {
    return '<div class="ba" data-ba><img src="' + it.src + '" alt="' + esc(L.after + ": " + it.alt) + '" width="1600" height="1100" loading="lazy" decoding="async">' +
      '<div class="ba__before"><img src="' + it.before + '" alt="' + esc(L.before + ": " + it.alt) + '" width="1600" height="1100" loading="lazy" decoding="async"></div>' +
      '<span class="ba__tag ba__tag--b">' + L.before + '</span><span class="ba__tag ba__tag--a">' + L.after + "</span>" +
      '<span class="ba__handle" aria-hidden="true"></span>' +
      '<input class="ba__range" type="range" min="0" max="100" value="50" aria-label="' + L.drag + '"></div>';
  }
  function dnHTML() { return '<button type="button" class="dn" aria-pressed="false" aria-label="' + L.showNight + '"><span>' + L.day + "</span><span>" + L.night + "</span></button>"; }
  function shotHTML(it, i) {
    return '<figure class="shot reveal" data-i="' + i + '">' +
      '<button type="button" class="shot__open" aria-haspopup="dialog" aria-label="' + esc(L.open + it.alt) + '">' +
      '<img src="' + it.src + '" alt="' + esc(it.alt) + '" width="1600" height="1100" loading="lazy" decoding="async">' +
      (it.night ? '<img class="shot__night" data-src="' + it.night + '" alt="" width="1600" height="1100">' : "") + "</button>" +
      (it.before ? '<span class="shot__badge">' + L.ba + "</span>" : "") + (it.night ? dnHTML() : "") +
      "</figure>";
  }
  function renderShots(el, items) {
    el._items = items;
    el.setAttribute("data-shots", "");
    el.innerHTML = items.length ? items.map(shotHTML).join("") : '<p class="muted">' + L.none + "</p>";
    U.reveal(el.querySelectorAll(".reveal"));
  }

  // ---- Before / after: one listener for every slider on the page ------------
  document.addEventListener("input", function (e) {
    if (e.target.classList && e.target.classList.contains("ba__range")) e.target.parentNode.style.setProperty("--pos", e.target.value + "%");
  });

  // Drag anywhere on the photo (mouse or finger), not only on the hidden thumb
  var baDrag = null;
  function baSet(ba, x) {
    var r = ba.getBoundingClientRect(), v = Math.max(0, Math.min(100, (x - r.left) / r.width * 100));
    ba.style.setProperty("--pos", v + "%");
    var rg = ba.querySelector(".ba__range"); if (rg) rg.value = Math.round(v);
  }
  document.addEventListener("pointerdown", function (e) {
    var ba = e.target.closest && e.target.closest(".ba"); if (!ba || e.button > 0) return;
    baDrag = { ba: ba, id: e.pointerId, x: e.clientX, y: e.clientY, on: e.pointerType === "mouse" };
    if (baDrag.on) { e.preventDefault(); baSet(ba, e.clientX); }
  });
  document.addEventListener("pointermove", function (e) {
    if (!baDrag || e.pointerId !== baDrag.id) return;
    if (!baDrag.on) { // touch: start once the finger moves sideways, so up/down still scrolls the page
      var dx = Math.abs(e.clientX - baDrag.x), dy = Math.abs(e.clientY - baDrag.y);
      if (dx < 6 && dy < 6) return;
      if (dy > dx) { baDrag = null; return; }
      baDrag.on = true;
    }
    baSet(baDrag.ba, e.clientX);
  });
  function baEnd(e) {
    if (baDrag && e.pointerId === baDrag.id && !baDrag.on && e.type === "pointerup") baSet(baDrag.ba, e.clientX); // a tap moves it too
    baDrag = null;
  }
  document.addEventListener("pointerup", baEnd);
  document.addEventListener("pointercancel", function () { baDrag = null; });

  // ---- Day / night on photo cards ---------------------------------------------
  document.addEventListener("click", function (e) {
    var b = e.target.closest(".shot .dn"); if (!b) return;
    var fig = b.closest(".shot"), n = fig.querySelector(".shot__night"), on = b.getAttribute("aria-pressed") !== "true";
    if (n && !n.getAttribute("src")) n.src = n.getAttribute("data-src");
    b.setAttribute("aria-pressed", on); fig.classList.toggle("is-night", on);
  });

  // ---- Community galleries: <div class="shots" data-gallery="villas" data-files="01.webp,06.webp"> ----
  document.querySelectorAll("[data-gallery]").forEach(function (el) {
    var files = el.getAttribute("data-files");
    var items = list(el.getAttribute("data-gallery"), files ? files.split(",") : null);
    if (items.length) renderShots(el, items);
  });

  // ---- Home page before/after: one slider, chips to switch between projects ------
  var hb = document.getElementById("home-ba");
  if (hb) {
    var seen = {}, pairs = all().filter(function (it) { if (!it.before || seen[it.title]) return false; seen[it.title] = 1; return true; }); // one chip per project
    var ba = hb.querySelector(".ba"), capP = hb.querySelector(".ba-caption p"), chipsEl = hb.querySelector(".chips");
    if (ba && pairs.length > 1 && chipsEl) {
      // the pair written in the HTML is the one shown first
      var shown = ba.querySelector("img").getAttribute("src"), first = 0;
      pairs.forEach(function (it, i) { if (it.src === shown) first = i; });
      chipsEl.innerHTML = pairs.map(function (it, i) { return '<button type="button" class="chip" aria-pressed="' + (i === first) + '" data-i="' + i + '">' + esc(it.title) + "</button>"; }).join("");
      chipsEl.addEventListener("click", function (e) {
        var c = e.target.closest(".chip"); if (!c) return;
        var it = pairs[+c.getAttribute("data-i")], imgs = ba.querySelectorAll("img");
        chipsEl.querySelectorAll(".chip").forEach(function (o) { o.setAttribute("aria-pressed", o === c); });
        ba.classList.add("is-swapping");
        setTimeout(function () {
          imgs[0].src = it.src; imgs[0].alt = L.after + ": " + it.alt; imgs[1].src = it.before; imgs[1].alt = L.before + ": " + it.alt;
          if (capP) capP.textContent = it.title;
          ba.classList.remove("is-swapping");
        }, U.reduce ? 0 : 350);
      });
    }
  }

  // ---- Project tiles (name only; a tap opens the full-screen gallery) ---------------
  var wrap = document.getElementById("project-tiles");
  var keys = Object.keys(S.projects);
  function renderTiles() {
    wrap.innerHTML = keys.map(function (k, i) {
      var p = S.projects[k], first = p.photos[0];
      return '<button type="button" class="tile reveal" data-delay="' + i + '" data-project="' + k + '" aria-haspopup="dialog">' +
        '<div class="tile__img"><img src="' + p.folder + first.file + '" alt="' + esc(p.title[lang]) + '" width="1600" height="1100" loading="lazy" decoding="async"></div>' +
        '<div class="tile__meta"><span class="tile__title">' + p.title[lang] + "</span></div></button>";
    }).join("");
    // tiles were added after main.js ran its observer, so reveal them directly
    requestAnimationFrame(function () { wrap.querySelectorAll(".reveal").forEach(function (t) { setTimeout(function () { t.classList.add("is-in"); }, 80); }); });
  }
  if (wrap) {
    renderTiles();
    wrap.addEventListener("click", function (e) {
      var t = e.target.closest("[data-project]");
      if (t) open(list(t.getAttribute("data-project")), 0, S.projects[t.getAttribute("data-project")].title[lang]);
    });
  }
  document.addEventListener("click", function (e) {
    var b = e.target.closest(".shot__open"); if (!b) return;
    var box = b.closest("[data-shots]"); if (!box || !box._items) return;
    var i = +b.parentNode.getAttribute("data-i"), heading = box.getAttribute("data-title");
    open(box._items, i, heading || "");
  });

  // ---- Lightbox -----------------------------------------------------------
  var lb = document.createElement("div");
  lb.className = "lb";
  lb.setAttribute("role", "dialog");
  lb.setAttribute("aria-modal", "true");
  lb.setAttribute("aria-hidden", "true");
  lb.innerHTML =
    '<div class="lb__top"><div><div class="lb__title"></div><div class="lb__counter" aria-live="polite"></div></div>' +
    '<button type="button" class="lb__close" aria-label="' + L.close + '">×</button></div>' +
    '<div class="lb__stage"><button type="button" class="lb__nav lb__prev" aria-label="' + L.prev + '"><span>←</span></button>' +
    '<img alt="">' +
    baHTML({ src: "", before: "", alt: "" }).replace(/ src=""/g, "").replace(/ loading="lazy"/g, "") + dnHTML() +
    '<button type="button" class="lb__nav lb__next" aria-label="' + L.next + '"><span>→</span></button></div>' +
    '<div class="lb__caption"></div><div class="lb__thumbs" role="tablist"></div>';
  document.body.appendChild(lb);

  var stage = lb.querySelector(".lb__stage"), img = stage.querySelector(":scope > img"), title = lb.querySelector(".lb__title"),
      counter = lb.querySelector(".lb__counter"), caption = lb.querySelector(".lb__caption"),
      thumbs = lb.querySelector(".lb__thumbs"), closeBtn = lb.querySelector(".lb__close"),
      lbBa = stage.querySelector(".ba"), lbBaImgs = lbBa.querySelectorAll("img"), lbRange = lbBa.querySelector(".ba__range"),
      dn = stage.querySelector(".dn");
  var cur = [], idx = 0, lastFocus = null, fixedTitle = "";
  dn.hidden = true;

  function open(items, start, heading) {
    if (!items.length) return;
    cur = items; idx = start || 0; lastFocus = document.activeElement; fixedTitle = heading || "";
    lb.setAttribute("aria-label", fixedTitle || items[0].title);
    thumbs.innerHTML = cur.map(function (it, i) {
      return '<button type="button" data-i="' + i + '" aria-label="' + L.photo + (i + 1) + '"><img src="' + it.src + '" alt="" width="76" height="54" loading="lazy"></button>';
    }).join("");
    show(idx);
    lb.classList.add("is-open"); lb.setAttribute("aria-hidden", "false");
    document.body.classList.add("lb-open");
    closeBtn.focus();
  }
  function close() {
    lb.classList.remove("is-open"); lb.setAttribute("aria-hidden", "true");
    document.body.classList.remove("lb-open");
    if (lastFocus) lastFocus.focus();
  }
  function setImg(src, alt) {
    img.classList.add("is-loading");
    var pre = new Image();
    pre.onload = pre.onerror = function () { img.src = pre.src; img.alt = alt; img.classList.remove("is-loading"); };
    pre.src = src;
  }
  function show(i) {
    var n = cur.length;
    idx = (i + n) % n;
    var it = cur[idx];
    stage.classList.toggle("has-ba", !!it.before);
    dn.hidden = !it.night || !!it.before;
    dn.setAttribute("aria-pressed", "false");
    if (it.before) {
      lbBaImgs[0].src = it.src; lbBaImgs[0].alt = L.after + ": " + it.alt;
      lbBaImgs[1].src = it.before; lbBaImgs[1].alt = L.before + ": " + it.alt;
      lbRange.value = 50; lbBa.style.setProperty("--pos", "50%");
    } else setImg(it.src, it.alt);
    title.textContent = fixedTitle || it.title;
    counter.textContent = U.fmt(idx + 1) + " / " + U.fmt(n);
    caption.textContent = "";
    thumbs.querySelectorAll("button").forEach(function (b, j) {
      b.setAttribute("aria-current", j === idx ? "true" : "false");
      if (j === idx) b.scrollIntoView({ block: "nearest", inline: "center", behavior: U.reduce ? "auto" : "smooth" });
    });
    // preload neighbours
    [idx + 1, idx - 1].forEach(function (k) { new Image().src = cur[(k + n) % n].src; });
  }
  dn.addEventListener("click", function () {
    var it = cur[idx], on = dn.getAttribute("aria-pressed") !== "true";
    dn.setAttribute("aria-pressed", on);
    setImg(on ? it.night : it.src, it.alt);
  });
  // In RTL, "next" sits on the left — keep arrow keys matching what the user sees
  function next() { show(idx + 1); }
  function prev() { show(idx - 1); }

  lb.querySelector(".lb__next").addEventListener("click", next);
  lb.querySelector(".lb__prev").addEventListener("click", prev);
  closeBtn.addEventListener("click", close);
  thumbs.addEventListener("click", function (e) { var b = e.target.closest("button"); if (b) show(+b.getAttribute("data-i")); });
  // tap outside the photo closes
  stage.addEventListener("click", function (e) { if (e.target === stage) close(); });
  lb.querySelector(".lb__caption").addEventListener("click", close);

  document.addEventListener("keydown", function (e) {
    if (!lb.classList.contains("is-open")) return;
    var onSlider = e.target === lbRange;   // arrow keys move the before/after slider when it has focus
    if (e.key === "Escape") close();
    else if (e.key === "ArrowRight" && !onSlider) (AR ? prev : next)();
    else if (e.key === "ArrowLeft" && !onSlider) (AR ? next : prev)();
    else if (e.key === "Tab") {
      // keep focus inside the dialog
      var f = lb.querySelectorAll("button:not([hidden])"), first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });

  // swipe (not while dragging the before/after slider)
  var sx = 0, sy = 0, swipe = false;
  stage.addEventListener("touchstart", function (e) { swipe = !e.target.closest(".ba"); sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
  stage.addEventListener("touchend", function (e) {
    if (!swipe) return;
    var dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy;
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) {
      var forward = dx < 0;              // swipe left = next (LTR)
      if (AR) forward = !forward;
      forward ? next() : prev();
    }
  });
})();
