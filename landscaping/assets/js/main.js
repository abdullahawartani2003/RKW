/* Shared site behaviour: header, footer, WhatsApp, reveal-on-scroll, config binding.
   Content that changes often lives in config.js — not here. */
(function () {
  "use strict";
  var S = window.SITE;
  var html = document.documentElement;
  var lang = html.lang === "ar" ? "ar" : "en";
  var AR = lang === "ar";
  html.classList.add("js");

  var T = {
    en: {
      home: "Home", projects: "Projects", services: "Services", pricing: "Pricing", process: "How we work",
      about: "About", contact: "Contact", menu: "Menu", close: "Close", toggle: "عربي", tagline: "Outdoor living · Dubai",
      footLine: "Gardens, shade and outdoor rooms designed for the way Dubai families actually live outside.",
      explore: "Explore", reach: "Get in touch", visit: "Visit", rights: "All rights reserved.",
      wa: "WhatsApp us", waMsg: "Hello, I'm on your {page} page and I'd like to ask about a garden project.",
      waVisit: "Hello, I'd like to book a free site visit for my garden.",
      pages: { home: "home", about: "about", projects: "projects", pricing: "pricing", process: "process", contact: "contact", area: "{area}" },
      areas: "Areas we serve", book: "Book a free site visit", areaFile: "landscaping-",
    },
    ar: {
      home: "الرئيسية", projects: "المشاريع", services: "الخدمات", pricing: "الأسعار", process: "طريقة عملنا",
      about: "من نحن", contact: "تواصل معنا", menu: "القائمة", close: "إغلاق", toggle: "EN", tagline: "مساحات خارجية · دبي",
      footLine: "حدائق ومظلات ومساحات خارجية مصممة لطريقة عيش العائلات في دبي فعلًا.",
      explore: "تصفّح", reach: "تواصل", visit: "زورونا", rights: "جميع الحقوق محفوظة.",
      wa: "واتساب", waMsg: "مرحبًا، أنا أتصفح {page} في موقعكم وأود الاستفسار عن مشروع حديقة.",
      waVisit: "مرحبًا، أود حجز زيارة موقع مجانية لحديقتي.",
      pages: { home: "الصفحة الرئيسية", about: "صفحة من نحن", projects: "صفحة المشاريع", pricing: "صفحة الأسعار", process: "صفحة طريقة العمل", contact: "صفحة التواصل", area: "صفحة {area}" },
      areas: "مناطق نخدمها", book: "احجز زيارة موقع مجانية", areaFile: "landscaping-",
    },
  }[lang];

  // Relative links: works when opened from disk (double-click) and on any host
  var base = "";
  var page = document.body.getAttribute("data-page") || "home";
  var areaName = document.body.getAttribute("data-area") || "";
  if (T.pages.area) T.pages.area = T.pages.area.replace("{area}", areaName);
  var img = (AR ? "../" : "") + "assets/img/";
  var brand = AR && S.brandAr ? S.brandAr : S.brand;
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // ---- Helpers exposed for other scripts ----------------------------------
  function waLink(msg) { return "https://wa.me/" + S.whatsapp + "?text=" + encodeURIComponent(msg); }
  function fmt(n) { return Math.round(n).toLocaleString(AR ? "ar-AE" : "en-US"); }
  function aed(n) { return AR ? fmt(n) + " درهم" : "AED " + fmt(n); }
  // Package price as shown on the site: "AED 10,000 – 12,000", or the package's priceNote when it has no price
  function pkgPrice(p) {
    if (typeof p.from !== "number") return p.priceNote ? p.priceNote[lang] : "";
    if (typeof p.to !== "number") return aed(p.from);
    return AR ? fmt(p.from) + " – " + fmt(p.to) + " درهم" : "AED " + fmt(p.from) + " – " + fmt(p.to);
  }
  window.SITE_UTIL = { lang: lang, AR: AR, waLink: waLink, fmt: fmt, aed: aed, pkgPrice: pkgPrice, base: base, reduce: reduce, T: T, page: page };

  // Path of the same page in the other language
  function otherLangPath() {
    var file = location.pathname.split("/").pop() || "index.html";
    if (!/\.html$/.test(file)) file = "index.html";
    return (AR ? "../" : "ar/") + file + location.hash;
  }

  // ---- Header -------------------------------------------------------------
  var nav = [
    ["home", "index.html"], ["projects", base + "projects.html"], ["services", "index.html#services"],
    ["pricing", base + "pricing.html"], ["process", base + "process.html"],
    ["contact", base + "contact.html"],
  ];
  function navItems(cls) {
    return nav.map(function (n) {
      var cur = n[0] === page ? ' aria-current="page"' : "";
      return '<li><a href="' + n[1] + '"' + cur + (cls ? ' class="' + cls + '"' : "") + ">" + T[n[0]] + "</a></li>";
    }).join("");
  }
  var header = document.getElementById("site-header");
  if (header) {
    header.className = "site-header";
    header.innerHTML =
      '<div class="wrap">' +
        '<a class="logo" href="index.html"><img class="logo__icon" src="' + img + 'logo-icon.png?v=20261210c" alt="" width="40" height="40"><span class="logo__text" lang="en" dir="ltr">' + S.brand + "<small>Outdoor living · Dubai</small></span></a>" +
        '<nav class="nav" aria-label="' + (AR ? "القائمة الرئيسية" : "Main") + '"><ul>' + navItems() +
          '<li><a class="lang-toggle" href="' + otherLangPath() + '" hreflang="' + (AR ? "en" : "ar") + '" lang="' + (AR ? "en" : "ar") + '">' + T.toggle + "</a></li>" +
        "</ul></nav>" +
        '<button class="menu-btn" type="button" aria-expanded="false" aria-controls="mobile-nav"><span class="mtxt">' + T.menu + '</span><span class="bars" aria-hidden="true"></span></button>' +
      "</div>";
    var mob = document.createElement("div");
    mob.className = "mobile-nav"; mob.id = "mobile-nav";
    mob.innerHTML =
      '<ul>' + navItems() + '<li><a href="' + otherLangPath() + '" lang="' + (AR ? "en" : "ar") + '">' + T.toggle + "</a></li></ul>" +
      '<div class="mobile-contact"><a href="tel:' + S.phone.replace(/\s/g, "") + '">' + S.phone + '</a><a href="mailto:' + S.email + '">' + S.email + "</a></div>";
    header.after(mob);

    var btn = header.querySelector(".menu-btn");
    function setMenu(open) {
      document.body.classList.toggle("menu-open", open);
      btn.setAttribute("aria-expanded", open);
      btn.querySelector(".mtxt").textContent = open ? T.close : T.menu;
      document.body.style.overflow = open ? "hidden" : "";
    }
    btn.addEventListener("click", function () { setMenu(!document.body.classList.contains("menu-open")); });
    mob.addEventListener("click", function (e) { if (e.target.closest("a")) setMenu(false); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && document.body.classList.contains("menu-open")) { setMenu(false); btn.focus(); } });

    var onScroll = function () { header.classList.toggle("is-solid", window.scrollY > 40); };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  // ---- Footer -------------------------------------------------------------
  var area = typeof S.area === "object" ? S.area[lang] : S.area;
  var footer = document.getElementById("site-footer");
  if (footer) {
    var ico = {
      instagram: '<svg viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r=".6"/></svg>',
      tiktok: '<svg viewBox="0 0 24 24"><path d="M14 3v11.5a3.5 3.5 0 1 1-3.5-3.5"/><path d="M14 3c.4 2.6 2.2 4.4 5 4.6"/></svg>',
      facebook: '<svg viewBox="0 0 24 24"><path d="M14 8h3V4h-3a4 4 0 0 0-4 4v3H7v4h3v6h4v-6h3l1-4h-4V8z"/></svg>',
    };
    var soc = Object.keys(S.social).map(function (k) {
      return '<a href="' + S.social[k] + '" target="_blank" rel="noopener" aria-label="' + k + '">' + (ico[k] || "") + "</a>";
    }).join("");
    document.querySelectorAll("[data-socials]").forEach(function (el) { el.innerHTML = soc; }); // contact page icons
    footer.className = "site-footer";
    footer.innerHTML =
      '<div class="wrap"><div class="foot-grid">' +
        '<div><a class="foot-logo" href="index.html"><img src="' + img + 'logo.webp" alt="' + brand + '" width="160" height="111" loading="lazy" decoding="async"></a>' +
          (S.tagline ? '<p class="foot-tagline">' + S.tagline[lang] + "</p>" : "") + "<p>" + T.footLine + '</p><div class="socials">' + soc + "</div></div>" +
        "<div><h2 class='foot-h'>" + T.explore + "</h2><ul>" + navItems() + "</ul></div>" +
        "<div><h2 class='foot-h'>" + T.reach + '</h2><ul><li><a href="' + waLink(T.waVisit) + '" target="_blank" rel="noopener">WhatsApp</a></li>' +
          '<li><a href="tel:' + S.phone.replace(/\s/g, "") + '" dir="ltr">' + S.phone + "</a></li>" +
          '<li><a href="mailto:' + S.email + '">' + S.email + "</a></li></ul></div>" +
        "<div><h2 class='foot-h'>" + T.visit + "</h2><p>" + (S.street ? S.street[lang] + "<br>" : "") + area + "<br>" + S.hours[lang] + '</p><p><a href="' + otherLangPath() + '" lang="' + (AR ? "en" : "ar") + '">' + (AR ? "English" : "العربية") + "</a></p></div>" +
      "</div>" +
      (S.communities ? '<div class="foot-areas"><b>' + T.areas + "</b>" + S.communities.map(function (c) {
        return '<a href="' + (c.href || T.areaFile + c.slug + ".html") + '">' + c[lang] + "</a>";
      }).join("") + "</div>" : "") +
      '<div class="foot-bottom"><span>© ' + S.year + " " + brand + ". " + T.rights + "</span><span>" + area + "</span></div></div>";
  }

  // ---- Sticky WhatsApp ----------------------------------------------------
  var wa = document.createElement("a");
  wa.className = "wa-float";
  wa.href = waLink(T.waMsg.replace("{page}", T.pages[page] || page));
  wa.target = "_blank"; wa.rel = "noopener";
  wa.setAttribute("aria-label", T.wa);
  wa.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2c-1.6 0-3.1-.4-4.4-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5c-.2 0-.4.1-.7.3-.2.3-.9.9-.9 2.2s.9 2.5 1 2.7c.1.2 1.8 2.8 4.4 3.9 1.6.7 2.3.8 3.1.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.5-.3z"/></svg><span class="t">' + T.wa + "</span>";
  document.body.appendChild(wa);

  // ---- Bind config values into the page -----------------------------------
  // <span data-cfg="stats.projects"></span>, <a data-wa="visit">, <a data-tel>, <a data-mail>
  function get(path) { return path.split(".").reduce(function (o, k) { return o == null ? o : o[k]; }, S); }
  document.querySelectorAll("[data-cfg]").forEach(function (el) {
    var v = get(el.getAttribute("data-cfg"));
    if (v && typeof v === "object") v = v[lang];
    if (v != null) el.textContent = v;
  });
  document.querySelectorAll("[data-wa]").forEach(function (el) {
    var key = el.getAttribute("data-wa");
    el.href = waLink(key === "visit" ? T.waVisit : el.getAttribute("data-wa-msg") || T.waMsg.replace("{page}", T.pages[page]));
    el.target = "_blank"; el.rel = "noopener";
  });
  // <span data-aed="packages.0.from">AED 10,000</span> → price from config, formatted for the page language
  document.querySelectorAll("[data-aed]").forEach(function (el) {
    var v = get(el.getAttribute("data-aed"));
    if (typeof v === "number") el.textContent = el.hasAttribute("data-plain") ? fmt(v) : aed(v);
  });
  // Keep the structured data (JSON-LD) in step with config.js: same name, address and phone everywhere
  var ld = document.getElementById("ld-business");
  if (ld) {
    try {
      var biz = JSON.parse(ld.textContent);
      biz.name = S.brand; if (S.brandAr) biz.alternateName = S.brandAr; if (S.tagline) biz.slogan = S.tagline[lang]; biz.telephone = S.phone.replace(/\s/g, ""); biz.email = S.email;
      if (biz.address) { biz.address.streetAddress = (S.street || {})[lang] || biz.address.streetAddress; }
      if (S.packages && S.packages[0]) biz.priceRange = "AED " + S.packages[0].from.toLocaleString("en-US") + "+";
      if (S.map) biz.hasMap = S.map;
      if (S.geo && biz.geo) { biz.geo.latitude = S.geo.lat; biz.geo.longitude = S.geo.lng; }
      ld.textContent = JSON.stringify(biz);
    } catch (err) { /* leave the static version in place */ }
  }
  // <a data-map> → Google Maps link for the address in config.js
  document.querySelectorAll("[data-map]").forEach(function (el) { if (S.map) { el.href = S.map; el.target = "_blank"; el.rel = "noopener"; } });
  document.querySelectorAll("[data-tel]").forEach(function (el) { el.href = "tel:" + S.phone.replace(/\s/g, ""); if (!el.children.length) el.textContent = S.phone; });
  document.querySelectorAll("[data-mail]").forEach(function (el) { el.href = "mailto:" + S.email; if (!el.children.length) el.textContent = S.email; });

  // ---- Pricing teaser strip (home) ----------------------------------------
  var strip = document.getElementById("price-strip");
  if (strip) {
    var rows = S.packages.map(function (p) {
      return '<a href="' + base + "pricing.html#" + p.id + '"><span class="pname">' + p.name[lang] + '</span><span class="pfrom">' +
        pkgPrice(p) + '</span><span class="pdesc">' + p.tagline[lang] + "</span></a>";
    });
    rows.push('<a href="' + base + 'pricing.html#builder"><span class="pname">' + (AR ? "صمّم باقتك" : "Customize yours") +
      '</span><span class="pfrom">' + (AR ? "أرسل طلبك" : "Send your request") + '</span><span class="pdesc">' +
      (AR ? "اختر المساحة والعناصر والتشطيب، وأرسلها لنا عبر واتساب لنرد بعرض سعر." : "Pick your size, features and finish, then send them to us on WhatsApp for a quote.") + "</span></a>");
    strip.innerHTML = rows.join("");
  }

  // ---- Services list: hover preview (desktop) / tap to expand (touch) -----
  var svcList = document.querySelector(".svc-list");
  if (svcList) {
    var preview = document.querySelector(".svc-preview");
    var imgs = preview ? preview.querySelectorAll("img") : [];
    svcList.querySelectorAll(".svc").forEach(function (svc, i) {
      var b = svc.querySelector(".svc__btn");
      b.addEventListener("click", function () {
        var open = !svc.classList.contains("is-open");
        svcList.querySelectorAll(".svc").forEach(function (o) { o.classList.remove("is-open"); o.querySelector(".svc__btn").setAttribute("aria-expanded", "false"); });
        svc.classList.toggle("is-open", open);
        b.setAttribute("aria-expanded", open);
        show();
      });
      var show = function () { imgs.forEach(function (im, j) { im.classList.toggle("is-active", j === i); }); };
      svc.addEventListener("mouseenter", show);
      b.addEventListener("focus", show);
    });
  }

  // ---- Reveal on scroll ---------------------------------------------------
  // Images that aren't already inside a .reveal block fade up on their own
  document.querySelectorAll("main img").forEach(function (im) {
    if (!im.closest(".reveal, .hero, .svc-preview, .svc__body, .ba, .shot, .tile")) im.classList.add("reveal", "img-reveal");
  });
  var revealEls = document.querySelectorAll(".reveal");
  if (!reduce && "IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); } });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    revealEls.forEach(function (el) { io.observe(el); });
    window.SITE_UTIL.reveal = function (els) { els.forEach(function (el) { io.observe(el); }); };
  } else {
    revealEls.forEach(function (el) { el.classList.add("is-in"); });
    window.SITE_UTIL.reveal = function (els) { els.forEach(function (el) { el.classList.add("is-in"); }); };
  }

  // ---- Hero video: only play if the file exists & motion allowed ----------
  var vid = document.querySelector(".hero video");
  if (vid) {
    vid.muted = true; vid.defaultMuted = true;   // browsers only autoplay muted video
    vid.addEventListener("error", function () { vid.style.display = "none"; }, true);
    if (reduce) { vid.removeAttribute("autoplay"); vid.pause(); }
    else {
      // Safari (Low Power Mode, autoplay settings) can refuse to start the video and shows a play button.
      // Try again; if it is still blocked, hide the video so the still poster behind it shows instead.
      var tryPlay = function () {
        var pr = vid.play();
        if (pr && pr.catch) pr.catch(function () { vid.classList.add("is-blocked"); });
      };
      tryPlay();
      vid.addEventListener("playing", function () { vid.classList.remove("is-blocked"); });
      // the first tap or scroll anywhere on the page counts as a user gesture, so try once more then
      var retry = function () { if (vid.paused) tryPlay(); window.removeEventListener("touchstart", retry); window.removeEventListener("scroll", retry); };
      window.addEventListener("touchstart", retry, { passive: true });
      window.addEventListener("scroll", retry, { passive: true });
    }
  }

  // ---- Soft page transitions between internal pages ----------------------
  if (!reduce) {
    document.addEventListener("click", function (e) {
      var a = e.target.closest("a");
      if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || a.target === "_blank") return;
      var url = new URL(a.href, location.href);
      if (url.origin !== location.origin || url.pathname === location.pathname || /\.(pdf|jpg|png|webp)$/i.test(url.pathname)) return;
      e.preventDefault();
      document.body.classList.add("is-leaving");
      setTimeout(function () { location.href = a.href; }, 260);
    });
    window.addEventListener("pageshow", function (e) { if (e.persisted) document.body.classList.remove("is-leaving"); });
  }

  // ---- Contact form → WhatsApp / mail fallback ----------------------------
  var form = document.getElementById("contact-form");
  if (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!form.reportValidity()) return;
      var d = new FormData(form);
      var lines = AR
        ? ["مرحبًا، طلب جديد من الموقع:", "الاسم: " + d.get("name"), "الهاتف: " + d.get("phone"), "المجتمع: " + d.get("community"), "نوع المشروع: " + d.get("type"), "التفاصيل: " + (d.get("message") || "-")]
        : ["Hello, new enquiry from the website:", "Name: " + d.get("name"), "Phone: " + d.get("phone"), "Community: " + d.get("community"), "Project type: " + d.get("type"), "Details: " + (d.get("message") || "-")];
      var file = d.get("files");
      if (file && file.name) lines.push(AR ? "لدي صور/مخططات سأرسلها هنا." : "I have photos/plans to send here.");
      window.open(waLink(lines.join("\n")), "_blank", "noopener");
      var st = document.getElementById("form-status");
      if (st) st.classList.add("is-shown");
    });
  }
})();

// ---- Hide details that are still placeholders (fill them in config.js and they show up) ----
(function () {
  function run() {
  var S = window.SITE || {};
  function hideIf(sel, test) { document.querySelectorAll(sel).forEach(function (el) { if (test(el)) el.style.display = "none"; }); }
  if (!S.email || /example\./.test(S.email)) {
    hideIf('a[href^="mailto:"]', function () { return true; });
    hideIf("[data-mail]", function () { return true; });
  }
  hideIf(".socials a", function (a) { return /^https?:\/\/(www\.)?[a-z]+\.com\/?$/.test(a.getAttribute("href") || ""); });
  hideIf(".socials", function (d) { return ![].some.call(d.children, function (a) { return a.style.display !== "none"; }); });
  hideIf('[data-cfg="stats.rating"]', function (el) { return /\[/.test(el.textContent) || /\[/.test((S.stats || {}).rating || ""); });
  document.querySelectorAll('[data-cfg="stats.rating"]').forEach(function (el) { if (el.style.display === "none") { var li = el.closest("li"); if (li) li.style.display = "none"; } });
  }
  run(); document.addEventListener("DOMContentLoaded", run); window.addEventListener("load", run);
})();
