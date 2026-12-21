/* زتونة الإنجليزي — app */
(function () {
  "use strict";

  var app = document.getElementById("app");
  var LS_THEME = "ztona.theme";
  var LS_DONE = "ztona.eng.done.v1";
  var LS_EXAM = "ztona.eng.exam.v1";
  var LS_ASK = "ztona.eng.ask.v1";

  var state = { index: null, unit: null, story: null };

  /* ---------- helpers ---------- */
  function $(s, r) { return (r || document).querySelector(s); }
  function el(tag, cls, html) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (html != null) n.innerHTML = html;
    return n;
  }
  function ar(n) {
    return String(n).replace(/[0-9]/g, function (d) { return "٠١٢٣٤٥٦٧٨٩"[d]; });
  }
  function esc(s) {
    return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }
  function ico(name) {
    var p = {
      spark: '<path d="M12 3l1.9 5.2L19 10l-5.1 1.8L12 17l-1.9-5.2L5 10l5.1-1.8z"/>',
      book: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H19v18H6.5A2.5 2.5 0 0 0 4 18.5z"/><path d="M4 18.5A2.5 2.5 0 0 1 6.5 16H19"/>',
      pen: '<path d="M4 20h4l10-10a2.8 2.8 0 0 0-4-4L4 16z"/><path d="M13.5 6.5l4 4"/>',
      list: '<path d="M8 6h12M8 12h12M8 18h12"/><path d="M4 6v.1M4 12v.1M4 18v.1"/>',
      words: '<path d="M4 7V5h16v2"/><path d="M12 5v14M9 19h6"/>',
      quiz: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.6 2.6 0 1 1 3.4 2.5c-.6.2-.9.8-.9 1.5v.4"/><path d="M12 17v.1"/>',
      chart: '<path d="M4 20V4"/><path d="M4 20h16"/><path d="M8 16V11M13 16V7M18 16v-6"/>',
      star: '<path d="M12 3l2.6 6.2 6.4.6-4.8 4.3 1.4 6.3L12 17l-5.6 3.4 1.4-6.3L3 9.8l6.4-.6z"/>'
    };
    return '<span class="block-ico"><svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">' + (p[name] || "") + "</svg></span>";
  }
  function mini(name) {
    var p = {
      layers: '<path d="M12 3l9 5-9 5-9-5z"/><path d="M3 13l9 5 9-5"/>',
      check: '<path d="M20 6L9 17l-5-5"/>',
      phone: '<rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M11 18.5h2"/>',
      book: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H19v18H6.5A2.5 2.5 0 0 0 4 18.5z"/>'
    };
    return '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">' + (p[name] || "") + "</svg>";
  }
  function lsGet(k, d) {
    try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; }
  }
  function lsSet(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }

  /* ---------- theme ---------- */
  function applyTheme(t) {
    document.documentElement.setAttribute("data-theme", t);
    lsSet(LS_THEME, t);
  }
  (function initTheme() {
    var btn = document.getElementById("themeToggle");
    if (!btn) return;
    btn.addEventListener("click", function () {
      var cur = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
      applyTheme(cur);
    });
  })();

  /* ---------- reveal ---------- */
  function markAnimOn() { document.documentElement.classList.add("anim-on"); }
  var io = null;
  function revealAll() {
    var nodes = [].slice.call(document.querySelectorAll(".reveal"));
    if (!("IntersectionObserver" in window)) { nodes.forEach(function (n) { n.classList.add("in"); }); return; }
    if (!io) {
      io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
        });
      }, { rootMargin: "0px 0px -8% 0px" });
    }
    nodes.forEach(function (n) {
      if (n.classList.contains("in")) return;
      if (n.getBoundingClientRect().top < window.innerHeight * 0.95) { n.classList.add("in"); return; }
      io.observe(n);
    });
  }
  function countUp(scope) {
    [].slice.call(scope.querySelectorAll("[data-count]")).forEach(function (n) {
      var target = parseInt(n.getAttribute("data-count"), 10) || 0;
      n.textContent = ar(target);
    });
  }
  function jumpTop() {
    var de = document.documentElement;
    de.style.scrollBehavior = "auto";
    window.scrollTo(0, 0);
    requestAnimationFrame(function () {
      window.scrollTo(0, 0);
      de.style.removeProperty("scroll-behavior");
    });
  }

  /* ---------- progress ---------- */
  function exams() { return lsGet(LS_EXAM, {}); }
  function examRec(unitId) { return exams()[String(unitId)] || null; }

  function updateProgress() {
    var chip = document.getElementById("progressChip");
    var ring = document.getElementById("ringFg");
    var txt = document.getElementById("progressText");
    if (!chip || !state.index) return;
    var units = state.index.units.filter(function (u) { return u.status === "ready"; });
    var done = 0;
    units.forEach(function (u) { var r = examRec(u.id); if (r && r.submitted) done++; });
    var pct = units.length ? Math.round((done / units.length) * 100) : 0;
    chip.hidden = pct === 0;
    if (ring) ring.style.strokeDashoffset = String(97.4 - (97.4 * pct) / 100);
    if (txt) txt.textContent = ar(pct) + "٪";
  }

  /* ---------- home ---------- */
  function renderHome() {
    var idx = state.index;
    app.innerHTML = "";
    var totalWords = 0, totalQ = 0;
    idx.units.forEach(function (u) {
      if (u.status !== "ready") return;
      totalWords += u.words || 0;
      totalQ += u.examCount || 0;
    });

    var hero = el("section", "hero reveal");
    hero.innerHTML =
      '<span class="kicker"><span class="dot"></span>إنجليزي · ' + esc(idx.grade) + " · " + esc(idx.year) + "</span>" +
      "<h1>الزتونة اللي <em>تفضل في دماغك</em></h1>" +
      '<p class="lead">كل وحدة في صفحة: خلاصة تُقرأ ليلة الامتحان، وكلمات ومصطلحات بمعانيها، وقواعد بشرح وأمثلة، ومهارة الكتابة بهيكلها، وأسئلة وامتحان في الآخر.</p>' +
      '<div class="hero-meta">' +
        '<span class="chip">' + mini("layers") + '<strong data-count="' + idx.units.length + '">٠</strong> وحدات</span>' +
        '<span class="chip">' + mini("book") + '<strong data-count="' + totalWords + '">٠</strong> كلمة ومصطلح</span>' +
        '<span class="chip">' + mini("check") + '<strong data-count="' + totalQ + '">٠</strong> سؤال امتحان</span>' +
        '<span class="chip">' + mini("phone") + "يشتغل على الموبايل</span>" +
      "</div>";
    app.appendChild(hero);

    var head = el("div", "section-head");
    head.innerHTML = "<h2>الوحدات</h2><span>ستة وحدات · الترم الأول</span>";
    app.appendChild(head);

    var grid = el("div", "unit-grid");
    idx.units.forEach(function (u, i) {
      var ready = u.status === "ready";
      var card = el(ready ? "a" : "div", "unit-card reveal" + (ready ? "" : " is-soon"));
      card.style.transitionDelay = (i * 40) + "ms";
      if (ready) card.href = "#/unit/" + u.id;
      var rec = examRec(u.id);
      card.innerHTML =
        '<span class="num">' + esc(u.label) + "</span>" +
        "<h3>" + esc(u.title) + "</h3>" +
        (u.titleAr ? '<p class="tagline">' + esc(u.titleAr) + "</p>" : "") +
        "<p>" + esc(u.summary) + "</p>" +
        '<div class="meta">' +
          (ready
            ? '<span class="pill ready">جاهز</span>' +
              (rec && rec.submitted ? '<span class="pill">نتيجتك ' + ar(rec.score) + "/" + ar(rec.total) + "</span>" : "") +
              '<span class="arrow">افتح الوحدة ←</span>'
            : '<span class="pill soon">قريبًا</span><span>لسه مش منشور</span>') +
        "</div>";
      grid.appendChild(card);
    });
    app.appendChild(grid);

    var sHead = el("div", "section-head");
    sHead.innerHTML = "<h2>القصة</h2><span>فصول ١–٦</span>";
    app.appendChild(sHead);
    var sc = el("a", "unit-card reveal");
    sc.href = "#/story";
    sc.innerHTML =
      '<span class="num">The Novel</span>' +
      "<h3>The Count of Monte Cristo</h3>" +
      '<p class="tagline">كونت دي مونت كريستو</p>' +
      "<p>ستة فصول: من وصول السفينة لمارسيليا، للمؤامرة والسجن، للأب فاريا والكنز. كل فصل بملخص وكلماته وأسئلته.</p>" +
      '<div class="meta"><span class="pill ready">جاهز</span><span>٦ فصول</span><span class="arrow">افتح القصة ←</span></div>';
    app.appendChild(sc);

    var how = el("div", "block reveal");
    how.innerHTML =
      '<div class="block-head">' + ico("list") + "<h3>إزاي تستخدمها؟</h3></div>" +
      '<ul class="klist">' +
        "<li>ابدأ بالزتونة: هي الخلاصة اللي المفروض تفضل معاك ليلة الامتحان.</li>" +
        "<li>بعدها نزّل على الكلمات والقواعد، وكل قاعدة ليها نقطة ناقلة وأمثلة وأخطاء شائعة.</li>" +
        "<li>اقرا مهارة الكتابة عشان تعرف الهيكل والعبارات الجاهزة قبل ما تكتب.</li>" +
        "<li>آخر حاجة: امتحان الوحدة. ٢٠ سؤال بمؤقت، وبيوريك غلطاتك واحدة واحدة.</li>" +
      "</ul>";
    app.appendChild(how);

    revealAll();
    updateProgress();
    countUp(hero);
    document.title = "زتونة الإنجليزي — تالتة ثانوي";
  }

  /* ---------- unit ---------- */
  function renderUnit(id) {
    var meta = (state.index.units || []).filter(function (u) { return String(u.id) === String(id); })[0];
    if (!meta || meta.status !== "ready") { location.hash = "#/"; return; }
    app.innerHTML = '<div class="loading"><div class="spinner"></div>جاري تحميل الوحدة…</div>';
    fetch(meta.file, { cache: "no-cache" })
      .then(function (r) { if (!r.ok) throw new Error("http " + r.status); return r.json(); })
      .then(function (unit) { state.unit = unit; paintUnit(unit); })
      .catch(function (e) {
        app.innerHTML = '<div class="empty">مش قادر أحمّل محتوى الوحدة. جرّب تحديث الصفحة.<br><small>' + esc(e.message) + "</small></div>";
      });
  }

  function blockHead(iconName, title, hint) {
    return '<div class="block-head">' + ico(iconName) + "<h3>" + esc(title) + "</h3>" +
      (hint ? '<p class="hint">' + esc(hint) + "</p>" : "") + "</div>";
  }

  function paintUnit(unit) {
    app.innerHTML = "";
    document.title = unit.title + " — زتونة الإنجليزي";
    var rec = examRec(unit.id);

    var bc = el("div", "breadcrumb");
    bc.innerHTML = '<a href="#/">الوحدات</a><span>›</span><span>' + esc(unit.label) + "</span>";
    app.appendChild(bc);

    var hero = el("section", "unit-hero reveal");
    var words = (unit.vocab || []).length;
    var grams = (unit.grammar || []).length;
    var qs = (unit.exam || []).length;
    hero.innerHTML =
      '<span class="kicker"><span class="dot"></span>' + esc(unit.label) + " · " + esc(unit.part || "الترم الأول") + "</span>" +
      "<h1 dir=\"ltr\" style=\"text-align:right\">" + esc(unit.title) + "</h1>" +
      (unit.titleAr ? '<p class="lead">' + esc(unit.titleAr) + "</p>" : "") +
      (unit.tagline ? '<p class="lead">' + esc(unit.tagline) + "</p>" : "") +
      '<div class="hero-meta">' +
        '<span class="chip">' + mini("book") + "<strong>" + ar(words) + "</strong> كلمة ومصطلح</span>" +
        '<span class="chip">' + mini("layers") + "<strong>" + ar(grams) + "</strong> قاعدة</span>" +
        '<span class="chip">' + mini("check") + "<strong>" + ar(qs) + "</strong> سؤال امتحان</span>" +
        (rec && rec.submitted ? '<span class="chip">' + mini("check") + "نتيجتك <strong>" + ar(rec.score) + "/" + ar(rec.total) + "</strong></span>" : "") +
      "</div>";
    app.appendChild(hero);

    /* ١ — الزتونة */
    if (unit.ztona && unit.ztona.length) {
      var z = el("div", "block ztona reveal");
      var zh = blockHead("spark", "الزتونة", ar(unit.ztona.length) + " نقطة تُحفظ") + '<ol class="zlist">';
      zh += unit.ztona.map(function (t, ti) {
        var extra = "";
        if (t.why) extra += '<div class="zp-why"><span class="zp-lbl">' + ico("spark") + "السبب من جوه القاعدة</span><p>" + t.why + "</p></div>";
        if (t.ex) {
          extra += '<details class="zp-ex"><summary>مثال محلول</summary><div class="zp-body">' +
            '<p class="zp-q">' + t.ex.q + "</p><ol>" +
            (t.ex.steps || []).map(function (s) { return "<li>" + s + "</li>"; }).join("") +
            '</ol><p class="zp-a">الإجابة: ' + t.ex.a + "</p></div></details>";
        }
        if (t.ask) {
          extra += '<div class="zp-ask"><span class="zp-lbl">اشرحها بكلامك</span><p class="zp-q">' + t.ask + "</p>" +
            '<textarea class="ask-box" rows="2" data-k="' + unit.id + ":" + (ti + 1) + '" placeholder="اكتب الفكرة بأسلوبك…"></textarea>' +
            (t.ans ? '<details class="zp-ans"><summary>شوف إجابة نموذجية</summary><div class="zp-body"><p>' + t.ans + "</p></div></details>" : "") +
            "</div>";
        }
        return '<li class="zpoint rich"><div class="zp-head"><span class="zp-num">' + ar(ti + 1) + '</span><p class="zp-text">' + t.t + "</p></div>" + extra + "</li>";
      }).join("");
      z.innerHTML = zh + "</ol>";
      app.appendChild(z);

      var asks = lsGet(LS_ASK, {});
      z.querySelectorAll(".ask-box").forEach(function (ta) {
        var k = ta.getAttribute("data-k");
        if (asks[k]) ta.value = asks[k];
        ta.addEventListener("input", function () { var m = lsGet(LS_ASK, {}); m[k] = ta.value; lsSet(LS_ASK, m); });
      });
    }

    /* ٢ — الكلمات */
    if (unit.vocab && unit.vocab.length) {
      var vb = el("div", "block reveal");
      vb.innerHTML = blockHead("words", "الكلمات والمصطلحات", ar(unit.vocab.length) + " كلمة بمعناها") +
        '<div class="legend"><span>★★ = اتسألت في مراجعة الوزارة</span><span>★ = في تمارين الوحدة</span><span>من غير نجمة = وردت في النص</span></div>' +
        '<div class="vocab-tools">' +
          '<input type="search" id="vSearch" placeholder="دوّر على كلمة أو معنى…" aria-label="بحث في الكلمات" />' +
          '<button class="fchip" type="button" data-f="all" aria-pressed="true">الكل</button>' +
          '<button class="fchip" type="button" data-f="2" aria-pressed="false">★★ الأهم</button>' +
          '<button class="fchip" type="button" data-f="1" aria-pressed="false">★</button>' +
        "</div>" +
        '<div class="table-wrap"><table class="vocab-table"><thead><tr><th>الكلمة</th><th>المعنى</th><th>النوع</th><th>المصدر</th><th></th></tr></thead><tbody id="vBody"></tbody></table></div>' +
        '<p class="vocab-empty" id="vEmpty" hidden>مفيش كلمة بالبحث ده.</p>';
      app.appendChild(vb);

      var body = vb.querySelector("#vBody");
      var empty = vb.querySelector("#vEmpty");
      var search = vb.querySelector("#vSearch");
      var filter = "all";
      function tagHtml(t) {
        if (t === 2) return '<span class="vtag t2">★★</span>';
        if (t === 1) return '<span class="vtag t1">★</span>';
        return "";
      }
      function paintVocab() {
        var q = (search.value || "").trim().toLowerCase();
        var rows = unit.vocab.filter(function (v) {
          if (filter === "2" && v.tag !== 2) return false;
          if (filter === "1" && v.tag !== 1) return false;
          if (!q) return true;
          return (v.w + " " + v.ar + " " + (v.src || "")).toLowerCase().indexOf(q) !== -1;
        });
        body.innerHTML = rows.map(function (v) {
          return "<tr>" +
            '<td class="w"><span class="ltr">' + esc(v.w) + "</span></td>" +
            '<td class="ar">' + esc(v.ar) + "</td>" +
            '<td class="ty">' + esc(v.type || "") + "</td>" +
            '<td class="src">' + esc(v.src || "") + "</td>" +
            '<td class="tag">' + tagHtml(v.tag) + "</td>" +
          "</tr>";
        }).join("");
        empty.hidden = rows.length > 0;
      }
      search.addEventListener("input", paintVocab);
      vb.querySelectorAll(".fchip").forEach(function (b) {
        b.addEventListener("click", function () {
          filter = b.getAttribute("data-f");
          vb.querySelectorAll(".fchip").forEach(function (x) { x.setAttribute("aria-pressed", String(x === b)); });
          paintVocab();
        });
      });
      paintVocab();
    }

    /* ٣ — القواعد */
    if (unit.grammar && unit.grammar.length) {
      var gr = el("div", "block reveal");
      gr.innerHTML = blockHead("chart", "القواعد", ar(unit.grammar.length) + " قاعدة بنقطة ناقلة") +
        unit.grammar.map(function (g) {
          var rules = (g.rules || []).map(function (r) {
            return '<div class="rule"><h5>' + r.h + "</h5><p>" + (r.form ? '<span class="frm">' + r.form + "</span> " : "") + r.p + "</p></div>";
          }).join("");
          var exs = (g.examples || []).length
            ? '<ul class="exlist">' + g.examples.map(function (e) {
                return '<li><span class="e">' + e.e + '</span><span class="a">' + (e.a || "") + "</span></li>";
              }).join("") + "</ul>"
            : "";
          var tbl = g.table && g.table.head
            ? '<div class="table-wrap"><table class="gtable"><thead><tr>' + g.table.head.map(function (h) { return "<th>" + h + "</th>"; }).join("") + "</tr></thead><tbody>" +
              g.table.rows.map(function (r) {
                return "<tr>" + r.map(function (c, ci) {
                  var isEn = /^[A-Za-z0-9 ,.'\"()!?\/\-]+$/.test(c);
                  return '<td' + (isEn ? ' class="en"' : "") + ">" + c + "</td>";
                }).join("") + "</tr>";
              }).join("") + "</tbody></table></div>"
            : "";
          var mis = (g.mistakes || []).length
            ? '<div class="mist"><h5>أخطاء شائعة</h5>' + g.mistakes.map(function (m) {
                return '<div class="row"><span class="w">✕ ' + m.w + '</span><span class="r">✓ ' + m.r + "</span>" +
                  (m.n ? '<span class="n">' + m.n + "</span>" : "") + "</div>";
              }).join("") + "</div>"
            : "";
          return '<article class="gram-card">' +
            "<h4>" + g.title + "</h4>" +
            (g.sub ? '<p class="gsub">' + g.sub + "</p>" : "") +
            '<div class="takeaway"><b>النقطة الناقلة</b><span>' + g.point + "</span></div>" +
            tbl + rules + exs + mis +
          "</article>";
        }).join("");
      app.appendChild(gr);
    }

    /* ٤ — الكتابة */
    if (unit.writing && unit.writing.length) {
      var wr = el("div", "block reveal");
      wr.innerHTML = blockHead("pen", "مهارة الكتابة", "الهيكل والعبارات") +
        unit.writing.map(function (w) {
          var steps = (w.steps || []).map(function (s) {
            return "<li><div><b>" + s.h + "</b><span>" + s.p + "</span></div></li>";
          }).join("");
          var ph = (w.phrases || []).length
            ? '<div class="chips-ph">' + w.phrases.map(function (p) { return "<span>" + p + "</span>"; }).join("") + "</div>"
            : "";
          var sm = w.sample ? '<div class="sample"><h6>نموذج قصير</h6><p>' + w.sample + "</p></div>" : "";
          return '<article class="write-card">' +
            "<h4>" + w.title + "</h4>" +
            (w.purpose ? '<p class="purpose">' + w.purpose + "</p>" : "") +
            (steps ? '<ol class="steps">' + steps + "</ol>" : "") +
            ph + sm +
          "</article>";
        }).join("");
      app.appendChild(wr);
    }

    /* ٥ — باقي الوحدة */
    if (unit.content && unit.content.length) {
      var co = el("div", "block reveal");
      co.innerHTML = blockHead("book", "باقي محتوى الوحدة", "قراءة · استماع · مواقف") +
        '<div class="mini-grid">' + unit.content.map(function (c) {
          return '<div class="mini-card"><h5>' + c.h + "</h5><p>" + c.p + "</p></div>";
        }).join("") + "</div>";
      app.appendChild(co);
    }

    /* ٦ — نقاط سريعة + أسئلة */
    if (unit.keyPoints && unit.keyPoints.length) {
      var kp = el("div", "block reveal");
      kp.innerHTML = blockHead("star", "نقاط سريعة قبل الامتحان") +
        '<ul class="klist">' + unit.keyPoints.map(function (t) { return "<li>" + t + "</li>"; }).join("") + "</ul>";
      app.appendChild(kp);
    }
    if (unit.quiz && unit.quiz.length) {
      var qz = el("div", "block reveal");
      qz.innerHTML = blockHead("quiz", "أسئلة سريعة", ar(unit.quiz.length) + " سؤال") +
        '<div class="quiz">' + unit.quiz.map(function (q, qi) {
          return '<div class="q"><button type="button"><span class="qn">' + ar(qi + 1) + "</span><span>" + q.q + "</span></button>" +
            '<div class="a"><p>' + q.a + "</p></div></div>";
        }).join("") + "</div>";
      app.appendChild(qz);
      qz.querySelectorAll(".q > button").forEach(function (b) {
        b.addEventListener("click", function () { b.parentElement.classList.toggle("open"); });
      });
    }

    /* ٧ — الامتحان */
    var ex = el("section", "block exam-teaser reveal");
    ex.innerHTML = blockHead("check", "امتحان الوحدة", ar((unit.exam || []).length) + " سؤال · " + ar(unit.examMinutes || 20) + " دقيقة") +
      "<p>أسئلة اختيار من متعدد على كلمات وقواعد الوحدة. بمؤقت، وتصحيح فوري، ومراجعة لكل غلطة بشرح.</p>" +
      '<div class="exam-actions">' +
        (rec && rec.submitted
          ? '<a class="btn-primary" href="#/unit/' + unit.id + '/exam">شوف نتيجتك (' + ar(rec.score) + "/" + ar(rec.total) + ")</a>"
          : '<a class="btn-primary" href="#/unit/' + unit.id + '/exam">ابدأ الامتحان</a>') +
        '<a class="btn-ghost" href="#/">كل الوحدات</a>' +
      "</div>";
    app.appendChild(ex);

    revealAll();
    updateProgress();
    markAnimOn();
  }

  /* ---------- الامتحان ---------- */
  var examTick = null;
  function stopTick() { if (examTick) { clearInterval(examTick); examTick = null; } }
  function mmss(ms) {
    if (ms < 0) ms = 0;
    var s = Math.round(ms / 1000), m = Math.floor(s / 60), r = s % 60;
    return ar(m) + ":" + (r < 10 ? "٠" : "") + ar(r);
  }
  function saveExamRec(unitId, rec) {
    var all = exams(); all[String(unitId)] = rec; lsSet(LS_EXAM, all);
  }
  function gradeExam(rec, unit, now) {
    var correct = 0;
    (unit.exam || []).forEach(function (it, i) { if (rec.answers[i] === it.a) correct++; });
    rec.score = correct;
    rec.total = (unit.exam || []).length;
    rec.submitted = true;
    rec.finishedAt = now;
    rec.timeUsed = Math.min(now, rec.endsAt) - rec.startedAt;
    return rec;
  }

  function renderExam(unitId) {
    stopTick();
    var meta = (state.index.units || []).filter(function (u) { return String(u.id) === String(unitId); })[0];
    if (!meta) { location.hash = "#/"; return; }
    var go = function (unit) {
      state.unit = unit;
      var rec = examRec(unit.id);
      var now = Date.now();
      if (rec && !rec.submitted && now >= rec.endsAt) { rec = gradeExam(rec, unit, rec.endsAt); saveExamRec(unit.id, rec); }

      app.innerHTML = "";
      document.title = "امتحان " + unit.label + " — زتونة الإنجليزي";
      var top = el("div", "exam-top");
      top.innerHTML =
        '<a class="back-link" href="#/unit/' + unit.id + '">→ ارجع للوحدة</a>' +
        '<div class="exam-title"><span class="exam-kicker">امتحان · ' + esc(unit.label) + "</span>" +
        "<h1 dir=\"ltr\" style=\"text-align:right\">" + esc(unit.title) + "</h1>" +
        "<p>" + ar((unit.exam || []).length) + " سؤال اختياري · " + ar(unit.examMinutes || 20) + " دقيقة</p></div>";
      app.appendChild(top);

      if (!rec) return examIntro(unit);
      if (rec.submitted) return examResult(unit, rec);
      return examRun(unit, rec);
    };
    if (state.unit && String(state.unit.id) === String(unitId)) return go(state.unit);
    app.innerHTML = '<div class="loading"><div class="spinner"></div>جاري تحميل الامتحان…</div>';
    fetch(meta.file, { cache: "no-cache" })
      .then(function (r) { return r.json(); })
      .then(go)
      .catch(function (e) {
        app.innerHTML = '<div class="empty">مش قادر أحمّل الامتحان.<br><small>' + esc(e.message) + "</small></div>";
      });
  }

  function examIntro(unit) {
    var mins = unit.examMinutes || 20;
    var card = el("div", "block exam-intro reveal");
    card.innerHTML =
      '<ul class="klist">' +
        "<li>" + ar((unit.exam || []).length) + " سؤال اختياري، كل سؤال ٤ اختيارات وإجابة واحدة صح.</li>" +
        "<li>المؤقت " + ar(mins) + " دقيقة، وبيبدأ أول ما تدوس ابدأ.</li>" +
        "<li>تقدر ترجع لأي سؤال وتغيّر إجابتك قبل التسليم.</li>" +
        "<li>بعد التسليم بتشوف درجتك، وكل غلطة بشرح سبب اختيارك الغلط والإجابة الصح.</li>" +
      "</ul>" +
      '<div class="exam-actions"><button type="button" class="btn-primary" id="startExam">ابدأ الامتحان</button></div>';
    app.appendChild(card);
    revealAll();
    document.getElementById("startExam").addEventListener("click", function () {
      var now = Date.now();
      saveExamRec(unit.id, {
        startedAt: now,
        endsAt: now + mins * 60000,
        answers: {},
        submitted: false
      });
      renderExam(unit.id);
    });
  }

  function examRun(unit, rec) {
    var items = unit.exam || [];
    var bar = el("div", "timerbar");
    bar.innerHTML =
      '<div class="tb-clock"><span class="tb-lbl">الوقت المتبقي</span><strong id="examClock">' + mmss(rec.endsAt - Date.now()) + "</strong></div>" +
      '<div class="tb-progress"><div class="tb-bar" id="examBar"></div></div>' +
      '<div class="tb-count"><span id="answeredCount">٠</span> / ' + ar(items.length) + "</div>";
    app.appendChild(bar);

    var nav = el("div", "qnav");
    nav.innerHTML = items.map(function (_, i) {
      return '<button type="button" class="qdot" data-goto="' + i + '">' + ar(i + 1) + "</button>";
    }).join("");
    app.appendChild(nav);

    var list = el("div", "exam-list");
    items.forEach(function (item, i) {
      var card = el("article", "qx");
      card.id = "qx-" + i;
      card.innerHTML =
        '<div class="qx-h"><span class="qx-n">' + ar(i + 1) + "</span><p lang=\"en\">" + item.q + "</p></div>" +
        '<div class="opts">' + item.o.map(function (op, oi) {
          return '<button type="button" class="opt" data-q="' + i + '" data-o="' + oi + '">' +
            '<span class="opt-k">' + ["أ", "ب", "ج", "د"][oi] + "</span><span>" + op + "</span></button>";
        }).join("") + "</div>";
      list.appendChild(card);
    });
    app.appendChild(list);

    var foot = el("div", "exam-foot");
    foot.innerHTML =
      '<button type="button" class="btn-primary" id="submitExam">سلّم الامتحان</button>' +
      '<span class="exam-note" id="examNote"></span>';
    app.appendChild(foot);

    function paint() {
      var answered = 0;
      items.forEach(function (_, i) {
        var pick = rec.answers[i];
        var card = document.getElementById("qx-" + i);
        if (card) {
          card.querySelectorAll(".opt").forEach(function (b) {
            b.classList.toggle("sel", String(pick) === b.dataset.o);
          });
          card.classList.toggle("answered", pick !== undefined);
        }
        var dot = app.querySelector('.qdot[data-goto="' + i + '"]');
        if (dot) dot.classList.toggle("done", pick !== undefined);
        if (pick !== undefined) answered++;
      });
      var c = document.getElementById("answeredCount");
      if (c) c.textContent = ar(answered);
      var barEl = document.getElementById("examBar");
      if (barEl) barEl.style.transform = "scaleX(" + (answered / items.length) + ")";
      var note = document.getElementById("examNote");
      if (note) {
        var left = items.length - answered;
        note.textContent = left === 0 ? "جاوبت كل الأسئلة ✓" : "باقي " + ar(left) + " سؤال";
        note.classList.toggle("ok", left === 0);
      }
    }

    app.querySelectorAll(".opt").forEach(function (b) {
      b.addEventListener("click", function () {
        rec.answers[b.dataset.q] = parseInt(b.dataset.o, 10);
        saveExamRec(unit.id, rec);
        paint();
      });
    });
    app.querySelectorAll(".qdot").forEach(function (d) {
      d.addEventListener("click", function () {
        var t = document.getElementById("qx-" + d.dataset.goto);
        if (t) t.scrollIntoView({ behavior: "smooth", block: "center" });
      });
    });

    function tick() {
      var left = rec.endsAt - Date.now();
      var clock = document.getElementById("examClock");
      if (clock) {
        clock.textContent = mmss(left);
        clock.parentElement.classList.toggle("warn", left <= 5 * 60000 && left > 60000);
        clock.parentElement.classList.toggle("danger", left <= 60000);
      }
      if (left <= 0) {
        stopTick();
        var r2 = gradeExam(rec, unit, rec.endsAt);
        saveExamRec(unit.id, r2);
        renderExam(unit.id);
      }
    }
    stopTick();
    examTick = setInterval(tick, 1000);
    tick();
    paint();

    document.getElementById("submitExam").addEventListener("click", function () {
      var unanswered = items.filter(function (_, i) { return rec.answers[i] === undefined; }).length;
      if (unanswered > 0 && !window.confirm("لسه فيه " + unanswered + " سؤال مش متجاوب. تسلّم برضه؟")) return;
      stopTick();
      var r3 = gradeExam(rec, unit, Date.now());
      saveExamRec(unit.id, r3);
      renderExam(unit.id);
      jumpTop();
    });
  }

  function examResult(unit, rec) {
    jumpTop();
    var pct = rec.total ? Math.round((rec.score / rec.total) * 100) : 0;
    var wrong = [];
    (unit.exam || []).forEach(function (it, i) { if (rec.answers[i] !== it.a) wrong.push(i); });
    var grade = pct >= 85 ? "ممتاز" : pct >= 70 ? "جيد جدًا" : pct >= 50 ? "محتاج مراجعة" : "راجع الوحدة تاني";
    var cls = pct >= 70 ? "good" : pct >= 50 ? "mid" : "low";

    var res = el("div", "result reveal");
    res.innerHTML =
      '<div class="res-ring ' + cls + '"><strong>' + ar(rec.score) + "</strong><span>من " + ar(rec.total) + "</span></div>" +
      '<div class="res-body">' +
        '<p class="res-grade ' + cls + '">' + grade + "</p>" +
        '<div class="res-chips">' +
          '<span class="chip">النسبة <strong>' + ar(pct) + "٪</strong></span>" +
          '<span class="chip">الوقت <strong>' + mmss(rec.timeUsed) + "</strong></span>" +
          '<span class="chip">غلط <strong>' + ar(wrong.length) + "</strong></span>" +
        "</div>" +
        '<div class="exam-actions">' +
          '<button type="button" class="btn-ghost" id="retryExam">أعد الامتحان</button>' +
          '<a class="btn-ghost" href="#/unit/' + unit.id + '">ارجع للوحدة</a>' +
        "</div>" +
      "</div>";
    app.appendChild(res);
    revealAll();

    if (wrong.length) {
      var rv = el("section", "review");
      rv.innerHTML = '<h2 class="rev-title">غلطاتك بالتفصيل <span>(' + ar(wrong.length) + ")</span></h2>" +
        wrong.map(function (i) {
          var item = unit.exam[i];
          var picked = rec.answers[i];
          var pickTxt = picked === undefined ? "مش جاوبت" : item.o[picked];
          var owhy = item.owhy && picked !== undefined ? item.owhy[picked] : "";
          return '<article class="rev">' +
            '<div class="rev-q"><span class="qx-n">' + ar(i + 1) + "</span><p>" + item.q + "</p></div>" +
            '<div class="rev-line bad"><span class="mark x">✕</span><span><b>إجابتك:</b> ' + pickTxt + "</span></div>" +
            (owhy ? '<p class="rev-why-opt"><b>إجابتك غلط لأن:</b> ' + owhy + "</p>" : "") +
            '<div class="rev-line good"><span class="mark v">✓</span><span><b>الإجابة الصح:</b> ' + item.o[item.a] + "</span></div>" +
            '<p class="rev-why">' + (item.why || "") + "</p>" +
          "</article>";
        }).join("");
      app.appendChild(rv);
    }
    document.getElementById("retryExam").addEventListener("click", function () {
      var all = exams(); delete all[String(unit.id)]; lsSet(LS_EXAM, all);
      renderExam(unit.id);
      jumpTop();
    });
    updateProgress();
  }

  /* ---------- القصة ---------- */
  function renderStory() {
    var go = function (story) {
      state.story = story;
      app.innerHTML = "";
      document.title = "القصة — زتونة الإنجليزي";
      var bc = el("div", "breadcrumb");
      bc.innerHTML = '<a href="#/">الوحدات</a><span>›</span><span>القصة</span>';
      app.appendChild(bc);

      var hero = el("section", "unit-hero reveal");
      hero.innerHTML =
        '<span class="kicker"><span class="dot"></span>The Novel · فصول ١–٦</span>' +
        "<h1>The Count of Monte Cristo</h1>" +
        '<p class="lead">كونت دي مونت كريستو — ستة فصول بملخص وكلمات وأسئلة.</p>' +
        (story.note ? '<p class="lead">' + story.note + "</p>" : "");
      app.appendChild(hero);

      var wrap = el("div", "ch-list");
      (story.chapters || []).forEach(function (ch) {
        var vocab = (ch.vocab || []).map(function (v) {
          return "<span><b>" + esc(v.w) + "</b>" + esc(v.ar) + "</span>";
        }).join("");
        var qs = (ch.qs || []).map(function (q, qi) {
          return '<div class="q"><button type="button"><span class="qn">' + ar(qi + 1) + "</span><span>" + q.q + "</span></button>" +
            '<div class="a"><p>' + q.a + "</p></div></div>";
        }).join("");
        var card = el("article", "ch-card reveal");
        card.innerHTML =
          '<div class="ch-head"><span class="ch-num">' + ar(ch.n) + "</span>" +
            "<div><h4>" + esc(ch.title) + '</h4><span class="t">' + esc(ch.titleEn || "") + "</span></div></div>" +
          '<p class="sum">' + ch.summary + "</p>" +
          (vocab ? '<div class="ch-vocab">' + vocab + "</div>" : "") +
          (qs ? '<div class="quiz" style="margin-top:12px">' + qs + "</div>" : "");
        wrap.appendChild(card);
      });
      app.appendChild(wrap);
      app.querySelectorAll(".q > button").forEach(function (b) {
        b.addEventListener("click", function () { b.parentElement.classList.toggle("open"); });
      });
      revealAll();
    };

    if (state.story) return go(state.story);
    app.innerHTML = '<div class="loading"><div class="spinner"></div>جاري تحميل القصة…</div>';
    fetch("story.json", { cache: "no-cache" })
      .then(function (r) { return r.json(); })
      .then(go)
      .catch(function (e) {
        app.innerHTML = '<div class="empty">مش قادر أحمّل القصة.<br><small>' + esc(e.message) + "</small></div>";
      });
  }

  /* ---------- router ---------- */
  function route() {
    stopTick();
    var h = (location.hash || "#/").replace(/^#/, "");
    var parts = h.split("/").filter(Boolean);
    if (parts[0] === "unit" && parts[1] && parts[2] === "exam") renderExam(parts[1]);
    else if (parts[0] === "unit" && parts[1]) renderUnit(parts[1]);
    else if (parts[0] === "story") renderStory();
    else renderHome();
  }

  fetch("units.json", { cache: "no-cache" })
    .then(function (r) { return r.json(); })
    .then(function (idx) {
      state.index = idx;
      window.addEventListener("hashchange", route);
      route();
      markAnimOn();
    })
    .catch(function (e) {
      app.innerHTML = '<div class="empty">مش قادر أحمّل المحتوى.<br><small>' + esc(e.message) + "</small></div>";
    });
})();
