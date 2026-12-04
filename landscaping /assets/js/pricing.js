/* Pricing page: package cards + "Customize yours" builder.
   All prices and rates live in config.js (SITE.packages and SITE.builder). */
(function () {
  "use strict";
  var S = window.SITE, U = window.SITE_UTIL, lang = U.lang, AR = U.AR, B = S.builder;

  var t = AR ? {
    popular: "الأكثر طلبًا", choose: "اطلب هذه الباقة", custom: "صمّم باقتك", customTag: "اختر ما تريد وأرسله لنا عبر واتساب، وسنرد عليك بعرض سعر.",
    customItems: ["المساحة بالمتر المربع", "العناصر التي تريدها", "مستوى التشطيب", "إرسال طلبك عبر واتساب"], customFrom: "حسب اختيارك", start: "ابدأ طلبك",
    waPkg: "مرحبًا، أنا مهتم بباقة {p} ({a}). أود حجز زيارة موقع مجانية.",
    waQuote: "مرحبًا، أنا مهتم بباقة {p} مع مسبح. أود حجز زيارة موقع للحصول على عرض سعر.",
    steps: ["المساحة", "العناصر", "التشطيب", "بياناتك"], next: "التالي", back: "رجوع",
    sizeH: "ما مساحة الحديقة تقريبًا؟", sizeHint: "لا تحتاج رقمًا دقيقًا — سنقيس في زيارة الموقع.", m2: "م²",
    presets: [["تاون هاوس", 60], ["فيلا عائلية", 180], ["فيلا كبيرة", 400]],
    featH: "ماذا تريد في حديقتك؟", featHint: "اختر كل ما يناسبك. يمكنك التعديل لاحقًا.",
    finH: "مستوى التشطيب", finHint: "يؤثر على المواد والتجهيزات، وليس على جودة التنفيذ.",
    youH: "أين نرسل عرض السعر؟", youHint: "سنفتح واتساب برسالة جاهزة تتضمن اختياراتك.",
    name: "الاسم", phone: "رقم الهاتف",
    send: "أرسل طلبي عبر واتساب", req: "طلبك", note: "نرد عليك بعرض سعر بعد مراجعة طلبك.",
    size: "المساحة", finish: "التشطيب", feats: "العناصر", none: "لم تختر عناصر بعد", nFeat: "{n} عناصر",
    msgHead: "مرحبًا، أرسل طلبي من موقعكم:", msgName: "الاسم", msgPhone: "الهاتف", msgPage: "الصفحة", msgEnd: "أرجو التواصل معي بعرض سعر.",
    title: "صمّم باقتك", close: "إغلاق",
  } : {
    popular: "Most popular", choose: "Ask about this package", custom: "Customize yours", customTag: "Choose what you want and send it to us on WhatsApp. We'll reply with a quote.",
    customItems: ["Your garden size in m²", "The features you want", "Your finish level", "Send your request on WhatsApp"], customFrom: "Built around you", start: "Start your request",
    waPkg: "Hello, I'm interested in the {p} package ({a}). I'd like to book a free site visit.",
    waQuote: "Hello, I'm interested in the {p} package with a swimming pool. I'd like to book a site visit for a quote.",
    steps: ["Size", "Features", "Finish", "Your details"], next: "Next", back: "Back",
    sizeH: "Roughly how big is the garden?", sizeHint: "No need to be exact — we measure properly on the site visit.", m2: "m²",
    presets: [["Townhouse", 60], ["Family villa", 180], ["Large villa", 400]],
    featH: "What would you like in it?", featHint: "Choose everything that applies. You can change it later.",
    finH: "Choose a finish level", finHint: "This changes materials and fittings — never the quality of the build.",
    youH: "Where should we send your quote?", youHint: "We'll open WhatsApp with your choices already written.",
    name: "Name", phone: "Phone",
    send: "Send my request on WhatsApp", req: "Your request", note: "We'll reply with a quote once we've seen your request.",
    size: "Garden size", finish: "Finish", feats: "Features", none: "No features selected yet", nFeat: "{n} features",
    msgHead: "Hello, I'm sending my request from your website:", msgName: "Name", msgPhone: "Phone", msgPage: "Page", msgEnd: "Please contact me with a quote.",
    title: "Customize yours", close: "Close",
  };

  // ---- Package cards ------------------------------------------------------
  var grid = document.getElementById("pkgs");
  if (grid) {
    var cards = S.packages.map(function (p) {
      return '<article class="pkg' + (p.popular ? " pkg--popular" : "") + '" id="' + p.id + '">' +
        (p.popular ? '<span class="pkg__badge">' + t.popular + "</span>" : "") +
        "<h3>" + p.name[lang] + '</h3><p class="muted small">' + p.tagline[lang] + "</p>" +
        '<p class="pkg__from' + (typeof p.from === "number" ? "" : " pkg__from--note") + '"><strong>' + U.pkgPrice(p) + "</strong></p>" +
        "<ul>" + p.items[lang].map(function (i) { return "<li>" + i + "</li>"; }).join("") + "</ul>" +
        '<a class="btn ' + (p.popular ? "btn--primary" : "btn--outline") + ' btn--block" target="_blank" rel="noopener" href="' +
          U.waLink((typeof p.from === "number" ? t.waPkg : t.waQuote).replace("{p}", p.name[lang]).replace("{a}", U.pkgPrice(p))) + '">' + (p.cta ? p.cta[lang] : t.choose) + "</a></article>";
    });
    cards.push('<article class="pkg pkg--custom" id="customize"><h3>' + t.custom + '</h3><p class="muted small">' + t.customTag + "</p>" +
      '<p class="pkg__from">&nbsp;<strong>' + t.customFrom + "</strong></p>" +
      "<ul>" + t.customItems.map(function (i) { return "<li>" + i + "</li>"; }).join("") + "</ul>" +
      '<button type="button" class="btn btn--primary btn--block" data-open-builder>' + t.start + "</button></article>");
    grid.innerHTML = cards.join("");
  }

  // ---- Builder ------------------------------------------------------------
  var state = { size: B.sizeDefault, features: {}, finish: B.defaultFinish || "standard", step: 0 };
  var fin = Object.keys(B.finishes);

  var dlg = document.createElement("div");
  dlg.className = "builder-dialog";
  dlg.id = "builder";
  dlg.setAttribute("role", "dialog");
  dlg.setAttribute("aria-modal", "true");
  dlg.setAttribute("aria-labelledby", "builder-title");
  dlg.setAttribute("aria-hidden", "true");
  dlg.innerHTML =
    '<div class="builder">' +
      '<div class="builder__main">' +
        '<div class="builder__head"><h2 id="builder-title">' + t.title + '</h2><button type="button" class="builder__close" aria-label="' + t.close + '">×</button></div>' +
        '<div class="progress" aria-hidden="true">' + t.steps.map(function () { return "<span></span>"; }).join("") + "</div>" +

        '<section class="bstep" data-step="0"><span class="label">01 — ' + t.steps[0] + "</span><h3>" + t.sizeH + '</h3><p class="hint">' + t.sizeHint + "</p>" +
          '<div class="range-val"><span id="size-out"></span> <small>' + t.m2 + "</small></div>" +
          '<label class="sr-only" for="size">' + t.size + "</label>" +
          '<input type="range" id="size" min="' + B.sizeMin + '" max="' + B.sizeMax + '" step="' + B.sizeStep + '" value="' + B.sizeDefault + '">' +
          '<div class="range-scale"><span>' + U.fmt(B.sizeMin) + " " + t.m2 + "</span><span>" + U.fmt(B.sizeMax) + " " + t.m2 + "</span></div>" +
          '<div class="size-presets">' + t.presets.map(function (p) { return '<button type="button" class="chip" data-size="' + p[1] + '">' + p[0] + " · " + U.fmt(p[1]) + " " + t.m2 + "</button>"; }).join("") + "</div>" +
        "</section>" +

        '<section class="bstep" data-step="1"><span class="label">02 — ' + t.steps[1] + "</span><h3>" + t.featH + '</h3><p class="hint">' + t.featHint + '</p><div class="chips">' +
          B.features.map(function (f) {
            return '<button type="button" class="chip" aria-pressed="false" data-feat="' + f.id + '"><span class="tick" aria-hidden="true">✓</span>' + f[lang] +
              "</button>";
          }).join("") + "</div></section>" +

        '<section class="bstep" data-step="2"><span class="label">03 — ' + t.steps[2] + "</span><h3>" + t.finH + '</h3><p class="hint">' + t.finHint + '</p><div class="finish-opts" role="radiogroup">' +
          fin.map(function (k) {
            var f = B.finishes[k];
            return '<label class="finish-opt"><input type="radio" name="finish" value="' + k + '"' + (k === state.finish ? " checked" : "") + "><div><strong>" + f[lang] + "</strong><span>" + f.note[lang] + "</span></div></label>";
          }).join("") + "</div></section>" +

        '<section class="bstep" data-step="3"><span class="label">04 — ' + t.steps[3] + "</span><h3>" + t.youH + '</h3><p class="hint">' + t.youHint + "</p>" +
          '<form class="form" id="builder-form" novalidate>' +
            '<div class="two"><div class="field"><label for="b-name">' + t.name + '</label><input id="b-name" name="name" autocomplete="name" required></div>' +
            '<div class="field"><label for="b-phone">' + t.phone + '</label><input id="b-phone" name="phone" type="tel" inputmode="tel" autocomplete="tel" required dir="ltr" placeholder="+971"></div></div>' +
            '<button class="btn btn--primary btn--block" type="submit">' + t.send + "</button>" +
          "</form></section>" +

        '<div class="bnav"><button type="button" class="btn btn--outline" data-back>' + t.back + '</button><button type="button" class="btn btn--primary" data-next>' + t.next + "</button></div>" +
      "</div>" +
      '<aside class="builder__summary" aria-live="polite"><span class="label">' + t.req + '</span><div class="est est--choices" id="est"></div><p class="est-note">' + t.note + '</p><ul class="sum-list" id="sum"></ul></aside>' +
    "</div>";
  document.body.appendChild(dlg);

  var $ = function (s) { return dlg.querySelector(s); };
  var range = $("#size"), sizeOut = $("#size-out"), est = $("#est"), sum = $("#sum");
  var backBtn = $("[data-back]"), nextBtn = $("[data-next]"), lastFocus;

  function chosen() { return B.features.filter(function (f) { return state.features[f.id]; }).map(function (f) { return f[lang]; }); }
  function render() {
    sizeOut.textContent = U.fmt(state.size);
    var feats = chosen();
    // Short line (also shown on phones), then the full list
    est.textContent = U.fmt(state.size) + " " + t.m2 + " · " + t.nFeat.replace("{n}", U.fmt(feats.length)) + " · " + B.finishes[state.finish][lang];
    sum.innerHTML = "<li><span>" + t.size + "</span><span>" + U.fmt(state.size) + " " + t.m2 + "</span></li>" +
      "<li><span>" + t.finish + "</span><span>" + B.finishes[state.finish][lang] + "</span></li>" +
      (feats.length ? feats.map(function (f) { return '<li><span>' + f + '</span><span aria-hidden="true">✓</span></li>'; }).join("")
                    : '<li><span class="muted">' + t.none + "</span><span></span></li>");
    dlg.querySelectorAll(".size-presets .chip").forEach(function (c) { c.setAttribute("aria-pressed", +c.getAttribute("data-size") === state.size); });
  }
  function go(n) {
    state.step = Math.max(0, Math.min(3, n));
    dlg.querySelectorAll(".bstep").forEach(function (s) { s.classList.toggle("is-active", +s.getAttribute("data-step") === state.step); });
    dlg.querySelectorAll(".progress span").forEach(function (s, i) { s.classList.toggle("is-done", i <= state.step); });
    backBtn.style.visibility = state.step === 0 ? "hidden" : "visible";
    nextBtn.hidden = state.step === 3;
  }
  function open() {
    lastFocus = document.activeElement;
    dlg.classList.add("is-open"); dlg.setAttribute("aria-hidden", "false");
    document.body.classList.add("lb-open");
    go(0); render();
    setTimeout(function () { range.focus(); }, 50);
  }
  function close() {
    dlg.classList.remove("is-open"); dlg.setAttribute("aria-hidden", "true");
    document.body.classList.remove("lb-open");
    if (location.hash === "#builder") history.replaceState(null, "", location.pathname);
    if (lastFocus) lastFocus.focus();
  }

  range.addEventListener("input", function () { state.size = +range.value; render(); });
  dlg.querySelectorAll("[data-size]").forEach(function (c) { c.addEventListener("click", function () { state.size = +c.getAttribute("data-size"); range.value = state.size; render(); }); });
  dlg.querySelectorAll("[data-feat]").forEach(function (c) {
    c.addEventListener("click", function () {
      var id = c.getAttribute("data-feat");
      state.features[id] = !state.features[id];
      c.setAttribute("aria-pressed", state.features[id]);
      render();
    });
  });
  dlg.querySelectorAll('input[name="finish"]').forEach(function (r) { r.addEventListener("change", function () { state.finish = r.value; render(); }); });
  nextBtn.addEventListener("click", function () { go(state.step + 1); });
  backBtn.addEventListener("click", function () { go(state.step - 1); });
  $(".builder__close").addEventListener("click", close);
  dlg.addEventListener("click", function (e) { if (e.target === dlg) close(); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && dlg.classList.contains("is-open")) close(); });

  $("#builder-form").addEventListener("submit", function (e) {
    e.preventDefault();
    var form = e.target;
    if (!form.reportValidity()) return;
    var d = new FormData(form), feats = chosen();
    var msg = [
      t.msgHead,
      "• " + t.msgName + ": " + d.get("name"),
      "• " + t.msgPhone + ": " + d.get("phone"),
      "• " + t.size + ": " + U.fmt(state.size) + " " + t.m2,
      "• " + t.feats + ": " + (feats.length ? feats.join(AR ? "، " : ", ") : "-"),
      "• " + t.finish + ": " + B.finishes[state.finish][lang],
      "• " + t.msgPage + ": " + document.title + " — " + location.href.split("#")[0],
      "",
      t.msgEnd,
    ];
    window.open(U.waLink(msg.join("\n")), "_blank", "noopener");
  });

  document.addEventListener("click", function (e) {
    var o = e.target.closest("[data-open-builder]");
    if (o) { e.preventDefault(); open(); }
  });
  if (location.hash === "#builder" || location.hash === "#customize") open();
})();
