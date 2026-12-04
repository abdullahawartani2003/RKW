/* Light interactions: hero headline, parallax, number counters, style quiz, sticky mobile bar.
   No libraries. Everything here is optional — the page reads fine without it, and motion is
   skipped when the visitor has "reduce motion" switched on. */
(function () {
  "use strict";
  var S = window.SITE, U = window.SITE_UTIL;
  if (!S || !U) return;
  var AR = U.AR, lang = U.lang, reduce = U.reduce;

  // ---- Hero headline: reveal word by word ------------------------------------
  var h1 = document.querySelector(".hero h1");
  if (h1 && !reduce) {
    var n = 0;
    var wrapWords = function (node, tag) {
      var frag = document.createDocumentFragment();
      node.textContent.split(/(\s+)/).forEach(function (part) {
        if (!part) return;
        if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(" ")); return; }
        var outer = document.createElement("span"), inner = document.createElement("span");
        outer.className = "w"; inner.style.setProperty("--i", n++);
        if (tag) { var t = document.createElement(tag); t.textContent = part; inner.appendChild(t); } else inner.textContent = part;
        outer.appendChild(inner); frag.appendChild(outer);
      });
      return frag;
    };
    h1.setAttribute("aria-label", h1.textContent.replace(/\s+/g, " ").trim());
    Array.prototype.slice.call(h1.childNodes).forEach(function (node) {
      if (node.nodeType === 3) h1.replaceChild(wrapWords(node), node);
      else if (node.nodeType === 1) h1.replaceChild(wrapWords(node, node.tagName.toLowerCase()), node);
    });
    h1.classList.add("words");
  }

  // ---- Subtle parallax on large images ------------------------------------------
  if (!reduce && "IntersectionObserver" in window) {
    var layers = Array.prototype.slice.call(document.querySelectorAll(".split__img, [data-parallax]"));
    var visible = [], ticking = false;
    var update = function () {
      ticking = false;
      var vh = window.innerHeight;
      visible.forEach(function (el) {
        var r = el.getBoundingClientRect();
        var max = Math.min(36, r.height * 0.05);
        var p = (r.top + r.height / 2 - vh / 2) / vh;          // -0.5 … 0.5 while on screen
        el.style.setProperty("--py", (Math.max(-1, Math.min(1, p)) * -max).toFixed(1) + "px");
      });
    };
    var pio = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        var i = visible.indexOf(e.target);
        if (e.isIntersecting && i < 0) visible.push(e.target);
        else if (!e.isIntersecting && i > -1) visible.splice(i, 1);
      });
      update();
    }, { rootMargin: "10% 0px" });
    layers.forEach(function (el) { el.classList.add("parallax"); pio.observe(el); });
    if (layers.length) window.addEventListener("scroll", function () { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
  }

  // ---- Number counters ------------------------------------------------------------
  // The real number is written in the HTML (and filled from config.js), so crawlers and
  // visitors without JavaScript always see it. On screen it counts up to that same value.
  var counters = document.querySelectorAll("[data-count]");
  if (counters.length && !reduce && "IntersectionObserver" in window) {
    var toNum = function (t) { return parseFloat(t.replace(/[٠-٩]/g, function (d) { return "٠١٢٣٤٥٦٧٨٩".indexOf(d); }).replace(/٫/g, ".").replace(/[,٬]/g, "")); };
    var cio = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        cio.unobserve(e.target);
        var el = e.target, finalText = el.textContent, target = toNum(finalText);
        if (isNaN(target) || !/^[\d٠-٩.,٫٬]+$/.test(finalText.trim())) return;      // placeholders like [XX] are left alone
        var dec = (finalText.split(/[.٫]/)[1] || "").length, from = target * 0.4, t0 = null, dur = 1400;
        var loc = /[٠-٩]/.test(finalText) ? "ar-AE" : "en-US";      // keep the numerals the page already uses
        var f = function (v) { return v.toLocaleString(loc, { minimumFractionDigits: dec, maximumFractionDigits: dec }); };
        var step = function (ts) {
          if (!t0) t0 = ts;
          var k = Math.min(1, (ts - t0) / dur), eased = 1 - Math.pow(1 - k, 3);
          el.textContent = k < 1 ? f(from + (target - from) * eased) : finalText;
          if (k < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
      });
    }, { threshold: 0.6 });
    counters.forEach(function (el) { cio.observe(el); });
  }

  // ---- Sticky "Book a free site visit" bar (phones, after 40% scroll) -----------------
  var bar = document.createElement("div");
  bar.className = "sticky-cta";
  bar.innerHTML = '<a class="btn btn--primary" target="_blank" rel="noopener" href="' + U.waLink(U.T.waVisit) + '">' + U.T.book + "</a>";
  bar.setAttribute("inert", "");
  document.body.appendChild(bar);
  var barOn = false;
  var checkBar = function () {
    var max = document.documentElement.scrollHeight - window.innerHeight;
    var on = max > 200 && window.scrollY / max >= 0.4;
    if (on === barOn) return;
    barOn = on;
    bar.classList.toggle("is-shown", on);
    document.body.classList.toggle("has-sticky", on);
    if (on) bar.removeAttribute("inert"); else bar.setAttribute("inert", "");
  };
  window.addEventListener("scroll", checkBar, { passive: true });
  checkBar();

  // ---- Style quiz -------------------------------------------------------------------------
  var quiz = document.getElementById("style-quiz");
  if (quiz) {
    var Q = AR ? {
      step: "السؤال {n} من ٥", back: "السؤال السابق", yours: "أسلوبك", suggest: "الباقة المقترحة", from: "من ", send: "أرسل إجاباتي على واتساب", see: "تفاصيل الباقة", again: "أعد الاختبار",
      msg: "مرحبًا، أجبت عن اختبار الأسلوب في موقعكم:", mStyle: "الأسلوب: ", mPkg: "الباقة المقترحة: ", mEnd: "أود حجز زيارة موقع مجانية.",
      styles: {
        modern: ["عصري", "خطوط نظيفة وبلاط بمقاسات كبيرة وبرغولا ألمنيوم وإضاءة دافئة منخفضة."],
        mediterranean: ["متوسطي", "حجر دافئ وبرغولا خشبية وأشجار زيتون وحمضيات وطاولة طويلة للوجبات في الخارج."],
        majlis: ["مجلس عربي", "جلسات أرضية مبنية وفوانيس وسواتر مزخرفة ونخيل — مصممة للضيافة."],
        tropical: ["استوائي", "نخيل ونباتات عريضة الأوراق بطبقات متدرجة وأرضية خشبية ومسطح أخضر مظلل."],
        minimal: ["بسيط (مينيمال)", "حصى ونباتات قليلة مميزة ومساحة هادئة لا تحتاج إلا القليل من العناية."],
      },
      qs: [
        ["كيف ستستخدم الحديقة أغلب الوقت؟", [["استقبال الأهل والأصدقاء بجلسة مجلس", "majlis"], ["غداء وعشاء طويل في الخارج", "mediterranean"], ["ركن هادئ للاسترخاء", "minimal"], ["مساحة خضراء يلعب فيها الأطفال", "tropical"], ["سهرات مسائية بخطوط أنيقة وإضاءة جميلة", "modern"]]],
        ["أي المواد أقرب إلى ذوقك؟", [["خرسانة ناعمة ومعدن داكن وخطوط مستقيمة", "modern"], ["حجر دافئ وأصص فخارية وأشجار زيتون", "mediterranean"], ["خشب منقوش وفوانيس وجلسات أرضية", "majlis"], ["أرضيات خشبية ونخيل وأوراق عريضة", "tropical"], ["حصى فاتح ونباتات قليلة مميزة", "minimal"]]],
        ["كم تريد من الزراعة؟", [["كثيفة ومتدرجة — كلما زاد الأخضر كان أفضل", "tropical"], ["أعشاب عطرية وحمضيات وجهنمية", "mediterranean"], ["نخيل وياسمين حول الجلسة", "majlis"], ["أسيجة مرتبة وأعشاب زينة", "modern"], ["قليلة جدًا — سهلة العناية", "minimal"]]],
        ["ما مساحة المكان الخارجي؟", [["حديقة تاون هاوس (حتى ٨٠ م² تقريبًا)", 0], ["حديقة فيلا متوسطة (٨٠–٢٥٠ م²)", 1], ["أرض فيلا كبيرة (٢٥٠ م² أو أكثر)", 2]]],
        ["ماذا تريد أن ننفّذ؟", [["حديقة مرتبة وخضراء وقليلة الصيانة", 0], ["مظلة وجلسة مريحة", 1], ["كل شيء: مطبخ خارجي ومظلة وإضاءة", 2]]],
      ],
    } : {
      step: "Question {n} of 5", back: "Previous question", yours: "Your style", suggest: "Suggested package", from: "from ", send: "Send my answers on WhatsApp", see: "See the package", again: "Start again",
      msg: "Hello, I took the style quiz on your website:", mStyle: "Style: ", mPkg: "Suggested package: ", mEnd: "I'd like to book a free site visit.",
      styles: {
        modern: ["Modern", "Clean lines, large-format paving, an aluminium pergola and warm, low lighting."],
        mediterranean: ["Mediterranean", "Warm stone, a timber pergola, olive and citrus trees, and a long table for meals outside."],
        majlis: ["Arabic majlis", "Built-in low seating, lanterns, patterned screens and palms — made for hosting."],
        tropical: ["Tropical", "Layered palms and broad-leaf planting, timber decking and a shaded lawn."],
        minimal: ["Minimal", "Gravel, a few sculptural plants and a calm space that needs very little care."],
      },
      qs: [
        ["How will you use the garden most?", [["Hosting family and friends, majlis-style", "majlis"], ["Long lunches and dinners outside", "mediterranean"], ["A calm corner to switch off", "minimal"], ["Somewhere green for the kids to play", "tropical"], ["Evening drinks, clean lines, good lighting", "modern"]]],
        ["Which materials feel like you?", [["Smooth concrete, dark metal, straight lines", "modern"], ["Warm stone, terracotta pots, olive trees", "mediterranean"], ["Carved wood, lanterns, low cushions", "majlis"], ["Timber decking, palms, big leaves", "tropical"], ["Pale gravel, a few sculptural plants", "minimal"]]],
        ["How much planting do you want?", [["Lush and layered — the more green the better", "tropical"], ["Herbs, citrus and bougainvillea", "mediterranean"], ["Date palms and jasmine around the seating", "majlis"], ["Neat hedges and ornamental grasses", "modern"], ["Very little — easy to look after", "minimal"]]],
        ["How big is the outdoor space?", [["Townhouse garden (up to about 80 m²)", 0], ["Mid-size villa garden (80–250 m²)", 1], ["Large villa plot (250 m² or more)", 2]]],
        ["What do you want built?", [["A tidy, green, low-maintenance garden", 0], ["Shade and a proper seating area", 1], ["The full set: outdoor kitchen, shade and lighting", 2]]],
      ],
    };
    var answers = [], stepNo = 0;
    var progress = function () {
      return '<div class="progress" aria-hidden="true">' + Q.qs.map(function (_, i) { return '<span class="' + (i < stepNo ? "is-done" : "") + '"></span>'; }).join("") + "</div>";
    };
    var focusHead = function () { var h = quiz.querySelector("h3, .quiz__style"); if (h) { h.setAttribute("tabindex", "-1"); h.focus({ preventScroll: true }); } };
    var renderQ = function (focus) {
      var q = Q.qs[stepNo];
      quiz.innerHTML = progress() + '<div class="quiz__step"><span class="quiz__n">' + Q.step.replace("{n}", U.fmt(stepNo + 1)) + "</span><h3>" + q[0] + '</h3><div class="quiz__opts">' +
        q[1].map(function (o, i) { return '<button type="button" class="quiz__opt" data-o="' + i + '">' + o[0] + "</button>"; }).join("") + "</div>" +
        (stepNo ? '<button type="button" class="quiz__back">' + Q.back + "</button>" : "") + "</div>";
      if (focus) focusHead();
    };
    var renderResult = function () {
      var score = {}, best = null;
      [0, 1, 2].forEach(function (i) { var k = Q.qs[i][1][answers[i]][1]; score[k] = (score[k] || 0) + (i === 1 ? 2 : 1); });
      Object.keys(score).forEach(function (k) { if (!best || score[k] > score[best] || (score[k] === score[best] && k === Q.qs[1][1][answers[1]][1])) best = k; });
      var size = Q.qs[3][1][answers[3]][1], scope = Q.qs[4][1][answers[4]][1];
      var pkg = S.packages[Math.min(S.packages.length - 1, Math.round((size + 2 * scope) / 3))];
      var st = Q.styles[best];
      var lines = [Q.msg, Q.mStyle + st[0], Q.mPkg + pkg.name[lang] + " (" + U.pkgPrice(pkg) + ")"];
      Q.qs.forEach(function (q, i) { lines.push((i + 1) + ". " + q[0] + " — " + q[1][answers[i]][0]); });
      lines.push(Q.mEnd);
      stepNo = Q.qs.length;
      quiz.innerHTML = progress() + '<div class="quiz__step"><span class="quiz__n">' + Q.yours + '</span><div class="quiz__style">' + st[0] + "</div><p>" + st[1] + "</p>" +
        '<div class="quiz__pkg"><div><span class="quiz__n">' + Q.suggest + "</span><br><b>" + pkg.name[lang] + "</b></div><span>" + U.pkgPrice(pkg) + "</span></div>" +
        '<p class="muted small">' + pkg.tagline[lang] + '</p><div class="btns"><a class="btn btn--primary" target="_blank" rel="noopener" href="' + U.waLink(lines.join("\n")) + '">' + Q.send + "</a>" +
        '<a class="btn btn--outline" href="pricing.html#' + pkg.id + '">' + Q.see + '</a></div><button type="button" class="quiz__back" data-again>' + Q.again + "</button></div>";
      focusHead();
    };
    quiz.addEventListener("click", function (e) {
      var o = e.target.closest(".quiz__opt"), b = e.target.closest(".quiz__back");
      if (o) {
        answers[stepNo] = +o.getAttribute("data-o");
        stepNo++;
        if (stepNo < Q.qs.length) renderQ(true); else renderResult();
      } else if (b) {
        if (b.hasAttribute("data-again")) { answers = []; stepNo = 0; } else stepNo--;
        renderQ(true);
      }
    });
    renderQ(false);
  }
})();
