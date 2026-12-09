/* ============================================================
   刘玉玲 · 玉玉 —— 交互层
   0) 载入：进度条 + 逐颗点亮的心 + 行走的小人
   1) 封面：关键词逐个弹出
   2) 作品 / 影像 / 关于 / 人格 / 经历 / 技能 / 联系
   ============================================================ */
(function () {
  "use strict";
  var S = window.SITE;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var params = new URLSearchParams(location.search);

  /* 图片就绪后淡入；超时或异常时兜底显示，避免永久空白 */
  function revealImg(im, delay) {
    if (!im) return;
    var show = function () { im.setAttribute("data-loaded", ""); };
    if (im.complete && im.naturalWidth > 0) { show(); return; }
    im.addEventListener("load", show);
    im.addEventListener("error", show);
    setTimeout(show, delay || 4000);
  }

  function el(tag, cls, html) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (html != null) n.innerHTML = html;
    return n;
  }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
    });
  }
  var toastTimer;
  function toast(msg) {
    var t = $("#toast");
    t.textContent = msg;
    t.classList.add("is-on");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.remove("is-on"); }, 2600);
  }

  /* ============================================================
     0. 载入
     ============================================================ */
  var LOADER_KEY = "yuyu-loader-theme";

  function buildHearts() {
    var box = $("#loaderHearts");
    if (!box) return [];
    var HEART = '<path d="M12 21.2S3.2 15.6 3.2 9.1A4.9 4.9 0 0 1 12 6.3a4.9 4.9 0 0 1 8.8 2.8c0 6.5-8.8 12.1-8.8 12.1z"/>';
    box.innerHTML = "";
    var list = [];
    for (var i = 0; i < 4; i++) {
      var h = el("span", "heart");
      h.innerHTML =
        '<svg class="h-off" viewBox="0 0 24 24" fill="currentColor">' + HEART + "</svg>" +
        '<span class="h-clip"><svg class="h-on" viewBox="0 0 24 24" fill="currentColor">' + HEART + "</svg></span>";
      box.appendChild(h);
      list.push($(".h-clip", h));
    }
    return list;
  }

  function setProgress(pct, hearts) {
    var p = Math.max(0, Math.min(100, pct));
    var fill = $("#loaderFill");
    if (fill) fill.style.width = p + "%";
    var walker = $("#loaderWalker");
    if (walker) {
      var k = p / 100;
      // 沿楼顶线走向前方的星星：从 24% 到星星 72%，幂次加速（越走越快）
      walker.style.left = (24 + 48 * Math.pow(k, 1.9)) + "%";
      // 步频随速度加快
      walker.style.setProperty("--pace", (0.55 - 0.42 * k).toFixed(3) + "s");
    }
    var box = $("#loader");
    if (box) { p >= 80 ? box.classList.add("warp") : box.classList.remove("warp"); }
    $("#loaderPct").textContent = Math.round(p) + "%";
    $("#loader").setAttribute("aria-valuenow", Math.round(p));
    hearts.forEach(function (clip, i) {
      var local = (p - i * 25) / 25;
      local = local < 0 ? 0 : local > 1 ? 1 : local;
      clip.style.width = (local * 100) + "%";
    });
  }

  function runLoader(done) {
    var box = $("#loader");
    if (!box) { done(); return; }
    var hearts = buildHearts();
    var q = params.get("loader");
    box.setAttribute("data-theme", "night");

    if (reduce) { setProgress(100, hearts); box.classList.add("is-done"); box.style.display = "none"; done(); return; }

    // ?freeze=N 载入进度停在指定百分比，便于检查载入动画
    var freeze = params.get("freeze");
    if (freeze !== null) { setProgress(parseFloat(freeze) || 0, hearts); box.style.transition = "none"; return; }

    // ?noloader 跳过载入动画
    if (params.get("noloader") !== null) {
      box.style.display = "none";
      done();
      return;
    }

    var DUR = 2400;
    var t0 = performance.now();
    function step(now) {
      var k = Math.min(1, (now - t0) / DUR);
      var e = k < 0.75 ? (k / 0.75) * 0.8 : 0.8 + 0.2 * (1 - Math.pow(1 - (k - 0.75) / 0.25, 2.4));
      setProgress(e * 100, hearts);
      if (k < 1) { requestAnimationFrame(step); }
      else {
        // 冲线：人物化作一道光影掠过，再整体淡出
        box.classList.add("flash");
        setTimeout(function () {
          box.classList.add("is-done");
          setTimeout(function () { box.style.display = "none"; }, 950);
          done();
        }, 520);
      }
    }
    requestAnimationFrame(step);
  }

  /* ============================================================
     1. 封面：关键词逐个弹出
     ============================================================ */
  function buildCoverText() {
    var hello = $("#coverHello");
    hello.innerHTML = "";
    S.profile.greeting.split("").forEach(function (ch, i) {
      var s = el("span", "ch", esc(ch));
      s.style.setProperty("--i", i);
      hello.appendChild(s);
    });
    $("#coverOpen").textContent = S.profile.opening;

    var cloud = $("#kwCloud");
    cloud.innerHTML = "";
    var base = reduce ? 0 : 1400;
    var gap = reduce ? 0 : 150;
    var hot = ["博物馆", "运营", "AI 产品"];
    S.profile.keywords.forEach(function (kw, i) {
      var isHot = hot.indexOf(kw) > -1;
      var b = el("span", "kw" + (isHot ? " is-hot" : ""), esc(kw));
      b.style.setProperty("--d", base + i * gap);
      cloud.appendChild(b);
      if (reduce) b.classList.add("is-pop");
      else setTimeout(function () { b.classList.add("is-pop"); }, base + i * gap);
    });
    $("#coverCta").style.setProperty("--cta-delay", (base + S.profile.keywords.length * gap + 380) + "ms");
    setTimeout(function () { $("#coverHud").classList.add("is-on"); }, 300);
  }

  function enterSite(instant) {
    var cover = $("#cover");
    if (!cover || cover.dataset.done) return;
    cover.dataset.done = "1";
    document.body.classList.add("entered");
    document.body.classList.remove("locked");
    if (instant) { cover.style.display = "none"; return; }
    cover.classList.add("is-leaving");
    setTimeout(function () { cover.style.display = "none"; }, 1250);
    setTimeout(function () {
      if (window.scrollY < 40) window.scrollTo({ top: 0, behavior: "auto" });
    }, 60);
  }

  /* ============================================================
     2. 作品
     ============================================================ */
  var modalIdx = -1, lastFocus = null;

  function buildProjects() {
    var box = $("#projects");
    box.innerHTML = "";
    S.projects.forEach(function (p, i) {
      var n = el("article", "project reveal");
      var metrics = (p.metrics || []).map(function (m) {
        return '<div class="metric"><b>' + esc(m.value) + '</b><span>' + esc(m.label) + '</span></div>';
      }).join("");
      var tech = (p.tech || []).map(function (t) { return '<span class="tag">' + esc(t) + "</span>"; }).join("");
      var actions =
        '<button class="btn btn-primary" type="button" data-open="' + i + '">查看详情</button>' +
        (p.url ? '<a class="btn btn-ghost" href="' + esc(p.url) + '" target="_blank" rel="noopener">' + esc(p.urlLabel || "打开链接") + " ↗</a>" : "");
      n.innerHTML =
        '<div class="project-media' + (p.fit === "contain" ? " fit-contain" : "") + '"><span class="project-no">' + esc(p.no) + '</span>' +
        (p.cover ? '<img src="' + esc(p.cover) + '" alt="' + esc(p.title) + '" loading="lazy" decoding="async">' : "") + '</div>' +
        '<div class="project-body">' +
        '<div class="project-meta"><span class="kind">' + esc(p.kind) + '</span><span class="sep">/</span><span>' + esc(p.year) + '</span><span class="sep">/</span><span>' + esc(p.role) + '</span></div>' +
        '<h3 class="project-title">' + esc(p.title) + '</h3>' +
        '<p class="project-sum">' + esc(p.summary) + '</p>' +
        '<div class="project-metrics">' + metrics + '</div>' +
        '<div class="project-tech">' + tech + '</div>' +
        '<div class="project-actions">' + actions + '</div>' +
        '</div>';
      revealImg($(".project-media img", n));
      $("[data-open]", n).addEventListener("click", function () { openModal(i); });
      box.appendChild(n);
    });
  }

  function openModal(i) {
    var p = S.projects[i];
    if (!p) return;
    modalIdx = i;
    lastFocus = document.activeElement;
    var card = $("#modalCard");
    var links = (p.url ? '<a class="btn btn-primary" href="' + esc(p.url) + '" target="_blank" rel="noopener">' + esc(p.urlLabel || "打开链接") + " ↗</a>" : "");
    var extLinks = (p.links || []).map(function (l) {
      return '<a class="btn btn-ghost" href="' + esc(l.url) + '" target="_blank" rel="noopener">' + esc(l.label) + " ↗</a>";
    }).join("");
    card.innerHTML =
      '<button class="modal-close" type="button" aria-label="关闭">✕</button>' +
      (p.cover ? '<div class="modal-cover' + (p.fit === "contain" ? " fit-contain" : "") + '"><img src="' + esc(p.cover) + '" alt="' + esc(p.title) + '"></div>' : "") +
      '<div class="modal-meta"><span class="no">' + esc(p.no) + '</span><span>/</span><span>' + esc(p.kind) + '</span><span>/</span><span>' + esc(p.year) + '</span></div>' +
      '<h3 class="modal-title">' + esc(p.title) + '</h3>' +
      '<div class="modal-role">' + esc(p.role || "") + '</div>' +
      '<p class="modal-sum">' + esc(p.summary) + '</p>' +
      (p.detail ? '<p class="modal-detail">' + esc(p.detail) + '</p>' : "") +
      '<div class="modal-sub">要点</div><ul class="modal-list">' + (p.highlights || []).map(function (h) { return "<li>" + esc(h) + "</li>"; }).join("") + '</ul>' +
      '<div class="modal-sub">技术与方法</div><div class="modal-tech">' + (p.tech || []).map(function (t) { return '<span class="tag">' + esc(t) + "</span>"; }).join("") + '</div>' +
      (links ? '<div class="modal-links">' + links + '</div>' : "") +
      (extLinks ? '<div class="modal-sub">推文链接</div><div class="modal-links modal-links-list">' + extLinks + "</div>" : "") +
      '<div class="modal-nav"><button type="button" data-go="prev">← 上一个</button><span>' + esc(p.no) + " / 0" + S.projects.length + '</span><button type="button" data-go="next">下一个 →</button></div>';

    $(".modal-close", card).addEventListener("click", closeModal);
    $$("[data-go]", card).forEach(function (b) {
      b.addEventListener("click", function () {
        var d = b.dataset.go === "prev" ? -1 : 1;
        openModal((modalIdx + d + S.projects.length) % S.projects.length);
      });
    });
    var m = $("#modal");
    m.classList.add("is-open");
    m.setAttribute("aria-hidden", "false");
    document.body.classList.add("locked");
    card.scrollTop = 0;
    $(".modal-close", card).focus();
  }

  function closeModal() {
    var m = $("#modal");
    if (!m.classList.contains("is-open")) return;
    m.classList.remove("is-open");
    m.setAttribute("aria-hidden", "true");
    document.body.classList.remove("locked");
    if (lastFocus && lastFocus.focus) lastFocus.focus();
    modalIdx = -1;
  }

  /* ============================================================
     影像画廊 + 灯箱
     ============================================================ */
  function buildGallery() {
    var box = $("#gallery");
    if (!box) return;
    box.innerHTML = "";
    (S.gallery || []).forEach(function (g, i) {
      var n = el("figure", "shot reveal");
      n.tabIndex = 0;
      n.setAttribute("role", "button");
      n.setAttribute("aria-label", "查看大图：" + g.caption);
      n.innerHTML =
        '<img src="' + esc(g.src) + '" alt="' + esc(g.caption) + '" loading="lazy" decoding="async">' +
        '<figcaption class="shot-cap"><b>' + esc(g.caption) + '</b><span>' + esc(g.tag || "") + '</span></figcaption>';
      revealImg($("img", n));
      n.addEventListener("click", function () { openLightbox(i); });
      n.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openLightbox(i); }
      });
      box.appendChild(n);
    });
  }

  function openLightbox(i) {
    var g = (S.gallery || [])[i];
    if (!g) return;
    lastFocus = document.activeElement;
    $("#lightboxImg").src = g.src;
    $("#lightboxImg").alt = g.caption;
    $("#lightboxCap").textContent = g.caption + (g.tag ? " · " + g.tag : "");
    var lb = $("#lightbox");
    lb.classList.add("is-open");
    lb.setAttribute("aria-hidden", "false");
    document.body.classList.add("locked");
    $("#lightboxClose").focus();
  }

  function closeLightbox() {
    var lb = $("#lightbox");
    if (!lb.classList.contains("is-open")) return;
    lb.classList.remove("is-open");
    lb.setAttribute("aria-hidden", "true");
    document.body.classList.remove("locked");
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  /* ============================================================
     关于 / 人格 / 经历 / 技能 / 联系
     ============================================================ */
  function buildAbout() {
    var P = S.profile;
    $("#avatarFrame").innerHTML = P.avatar
      ? '<img src="' + esc(P.avatar) + '" alt="' + esc(P.name) + ' 的照片">'
      : '<svg viewBox="0 0 340 425" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="340" height="425" fill="#141c2e"/><circle cx="170" cy="176" r="52" fill="none" stroke="#a9c8e8" stroke-width="1.4" opacity=".7"/><path d="M92 330c14-46 44-66 78-66s64 20 78 66" fill="none" stroke="#a9c8e8" stroke-width="1.4" opacity=".7"/></svg>';
    $("#avatarTag").textContent = P.name;

    var body = $("#aboutBody");
    body.innerHTML = "";
    (P.about.paragraphs || []).forEach(function (t) { body.appendChild(el("p", "", esc(t))); });

    var facts = $("#facts");
    facts.innerHTML = "";
    (P.facts || []).forEach(function (f) {
      facts.appendChild(el("div", "fact", "<span>" + esc(f.label) + "</span><b>" + esc(f.value) + "</b>"));
    });

    var extra = $("#aboutExtra");
    extra.innerHTML = "";
    (P.interests || []).forEach(function (it) {
      extra.appendChild(el("span", "interest", '<span aria-hidden="true">' + esc(it.icon) + '</span><span>' + esc(it.label) + "</span>"));
    });
    var r = el("button", "btn-resume", "↓ " + esc(P.resume.label));
    r.type = "button";
    r.addEventListener("click", function () { openResume(); });
    extra.appendChild(r);
  }

  function openResume() {
    var u = S.profile.resume.url;
    // 手机端：iframe 内嵌 PDF 普遍无法渲染，直接整页打开（系统自带 PDF 预览）
    var isMobile = window.innerWidth < 640 || /Android|iPhone|iPad/i.test(navigator.userAgent);
    if (isMobile) {
      if (u) window.open(u, "_blank", "noopener");
      else toast("简历 PDF 尚未上传");
      return;
    }
    var m = $("#pdfModal"), f = $("#pdfFrame");
    if (m && f) {
      if (!f.getAttribute("data-loaded")) { f.src = "assets/resume.pdf"; f.setAttribute("data-loaded", "1"); }
      m.hidden = false;
      document.body.classList.add("locked");
      return;
    }
    if (u) window.open(u, "_blank", "noopener");
    else toast("简历 PDF 尚未上传");
  }
  var pdfClose = $("#pdfClose"), pdfModal = $("#pdfModal");
  if (pdfClose && pdfModal) {
    pdfClose.addEventListener("click", function () {
      pdfModal.hidden = true;
      document.body.classList.remove("locked");
    });
    pdfModal.addEventListener("click", function (e) {
      if (e.target === pdfModal) {
        pdfModal.hidden = true;
        document.body.classList.remove("locked");
      }
    });
  }

  function buildPersona() {
    var M = S.profile.mbti, Z = S.profile.zodiac;
    $("#mbtiCode").textContent = M.code;
    $("#mbtiTitle").textContent = M.title;
    $("#mbtiText").textContent = M.text;
    var axes = $("#mbtiAxes");
    axes.innerHTML = "";
    (M.axes || []).forEach(function (a) {
      axes.appendChild(el("div", "", "<b>" + esc(a.k) + "</b><span>" + esc(a.label) + "</span>"));
    });
    var points = $("#mbtiPoints");
    if (points) {
      points.innerHTML = "";
      (M.points || []).forEach(function (p) {
        points.appendChild(el("div", "mbti-point", "<b>" + esc(p.t) + "</b><span>" + esc(p.d) + "</span>"));
      });
    }
    var note = $("#mbtiNote");
    if (note) note.textContent = M.note || "";

    // 人格卡：素材11 图片
    var mi = $("#mbtiImage");
    if (mi) { if (M.image) mi.src = M.image; else mi.closest(".mbti-art").style.display = "none"; }

    // 星座
    var zi = $("#zodiacImage");
    if (Z.image) zi.src = Z.image; else zi.closest(".zodiac-art").style.display = "none";
    $("#zodiacName").textContent = Z.name + " · " + Z.cn;
    $("#zodiacDate").textContent = Z.date;
    $("#zodiacSection").textContent = Z.section;
    $("#zodiacPersona").textContent = Z.persona;
    var kw = $("#zodiacKw");
    kw.innerHTML = "";
    (Z.keywords || []).forEach(function (k) { kw.appendChild(el("span", "", esc(k))); });
    $("#zodiacMotto").textContent = "「" + Z.motto + "」";
    $("#zodiacMeta").innerHTML =
      "<span>象征物 <b>" + esc(Z.symbol) + "</b></span><span>对应水晶 <b>" + esc(Z.crystals) + "</b></span>";
    var zt = $("#zodiacTraits");
    zt.innerHTML = "";
    (Z.traits || []).forEach(function (t) {
      zt.appendChild(el("div", "ztrait", "<b>" + esc(t.title) + "</b><span>" + esc(t.text) + "</span>"));
    });
    $("#zodiacDec").textContent = Z.december;
    $("#zodiacSum").textContent = Z.summary;
  }

  function buildTimeline() {
    var box = $("#timeline");
    box.innerHTML = "";
    (S.timeline || []).forEach(function (t) {
      var n = el("div", "tl-item");
      n.innerHTML =
        '<div class="tl-period">' + esc(t.period) + "</div>" +
        '<div class="tl-title">' + esc(t.title) + "</div>" +
        '<div class="tl-org">' + esc(t.org) + "</div>" +
        '<ul class="tl-items">' + (t.items || []).map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</ul>" +
        '<div class="tl-tags">' + (t.tags || []).map(function (x) { return '<span class="tag">' + esc(x) + "</span>"; }).join("") + "</div>";
      box.appendChild(n);
    });
  }

  function buildSkills() {
    var box = $("#skillsGrid");
    box.innerHTML = "";
    (S.skills || []).forEach(function (g) {
      var n = el("div", "skill-group");
      n.innerHTML = "<h3>" + esc(g.group) + '</h3><div class="caps"></div>';
      var caps = $(".caps", n);
      (g.items || []).forEach(function (it, i) {
        var c = el("span", "cap", esc(it));
        c.style.setProperty("--i", i);
        caps.appendChild(c);
      });
      box.appendChild(n);
    });
  }

  function buildContact() {
    var C = S.contact;
    $("#contactHead").textContent = C.headline;
    $("#contactText").textContent = C.text;
    $("#contactMeta").innerHTML =
      "<span>现居 <b>" + esc(C.city) + "</b></span><span><b>" + esc(C.available) + "</b></span>";

    var mail = $("#mail");
    mail.removeAttribute("href");
    $("#mailAddr").textContent = C.email;
    mail.addEventListener("click", function (e) {
      if (e.target.closest(".copy")) {
        e.preventDefault();
        var done = function () { toast("邮箱已复制"); };
        if (navigator.clipboard) navigator.clipboard.writeText(C.email).then(done, done);
        else done();
      }
    });

    var box = $("#socials");
    if (box) box.style.display = "none";

    var lt = $("#loaderToggle");
    if (lt) {
      var lsync = function () {
        var cur = null;
        try { cur = localStorage.getItem(LOADER_KEY); } catch (e) {}
        lt.textContent = "载入配色：" + (cur === "pink" ? "粉" : "夜色");
      };
      lt.addEventListener("click", function () {
        var cur = null;
        try { cur = localStorage.getItem(LOADER_KEY); } catch (e) {}
        try { localStorage.setItem(LOADER_KEY, cur === "pink" ? "night" : "pink"); } catch (e) {}
        lsync();
        toast("载入配色已切换，刷新可见");
      });
      lsync();
    }
  }

  /* ============================================================
     AI 小助手
     ============================================================ */
  function buildBot() {
    var A = S.assistant;
    $("#botName").textContent = A.name;
    $("#botNote").textContent = A.note;
    var panel = $("#botPanel"), btn = $("#botBtn"), log = $("#botLog"), sugs = $("#botSugs");

    function say(text, me) {
      var m = el("div", "msg " + (me ? "me" : "bot"), esc(text));
      log.appendChild(m);
      log.scrollTop = log.scrollHeight;
    }
    function reply(q) {
      var s = q.toLowerCase().replace(/\s+/g, "");
      var hit = null;
      (A.qa || []).forEach(function (item) {
        if (hit) return;
        for (var i = 0; i < item.keys.length; i++) {
          if (s.indexOf(item.keys[i].toLowerCase()) > -1) { hit = item.answer; break; }
        }
      });
      setTimeout(function () { say(hit || A.fallback); }, 240);
    }
    function ask(q) {
      if (!q) return;
      say(q, true);
      reply(q);
    }

    (A.suggestions || []).forEach(function (s) {
      var b = el("button", "", esc(s));
      b.type = "button";
      b.addEventListener("click", function () { ask(s); });
      sugs.appendChild(b);
    });
    $("#botForm").addEventListener("submit", function (e) {
      e.preventDefault();
      var input = $("#botInput");
      ask(input.value.trim());
      input.value = "";
    });
    btn.addEventListener("click", function () {
      var open = panel.classList.toggle("is-open");
      btn.setAttribute("aria-expanded", open ? "true" : "false");
      if (open && !log.childElementCount) say(A.greeting);
      if (open) $("#botInput").focus();
    });
    $("#botClose").addEventListener("click", function () {
      panel.classList.remove("is-open");
      btn.setAttribute("aria-expanded", "false");
    });
  }

  /* ============================================================
     滚动进场 / 导航高亮
     ============================================================ */
  function observe() {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) e.target.classList.add("in"); });
    }, { threshold: 0.08, rootMargin: "0px 0px -6% 0px" });
    $$(".reveal").forEach(function (n) { io.observe(n); });

    var secs = $$("[data-sec]");
    var spy = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        var id = e.target.dataset.sec;
        $$("[data-link]").forEach(function (a) { a.classList.toggle("is-active", a.dataset.link === id); });
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    secs.forEach(function (s) { spy.observe(s); });
  }

  function nav() {
    var links = $("#navLinks"), burger = $("#navBurger");
    burger.addEventListener("click", function () {
      var open = links.classList.toggle("is-open");
      burger.setAttribute("aria-expanded", open ? "true" : "false");
    });
    $$("a", links).forEach(function (a) {
      a.addEventListener("click", function () { links.classList.remove("is-open"); });
    });
    var nr = $("#navResume");
    if (nr) nr.addEventListener("click", function (e) { e.preventDefault(); openResume(); });
    $("#toTop").addEventListener("click", function (e) {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
    });
  }

  /* ============================================================
     启动
     ============================================================ */
  /* ============================================================
     霍兰德职业测评：六维雷达图
     ============================================================ */
  function buildHolland() {
    var H = S.profile.holland;
    var box = $("#hollandChart");
    if (!H || !box) return;
    $("#hollandCode").textContent = H.code;
    $("#hollandText").textContent = H.text;
    var list = $("#hollandList");
    list.innerHTML = "";
    (H.points || []).forEach(function (p) { list.appendChild(el("li", "", esc(p))); });

    var dims = H.scores, n = dims.length, cx = 120, cy = 120, R = 88;
    function pt(i, v) {
      var a = -Math.PI / 2 + (i * 2 * Math.PI) / n;
      var r = (R * v) / 10;
      return (cx + r * Math.cos(a)).toFixed(1) + "," + (cy + r * Math.sin(a)).toFixed(1);
    }
    var rings = "";
    [2.5, 5, 7.5, 10].forEach(function (v) {
      rings += '<polygon points="' + dims.map(function (_, i) { return pt(i, v); }).join(" ") + '" class="hl-ring"/>';
    });
    var axes = "", labels = "";
    dims.forEach(function (d, i) {
      var a = -Math.PI / 2 + (i * 2 * Math.PI) / n;
      axes += '<line x1="' + cx + '" y1="' + cy + '" x2="' + (cx + R * Math.cos(a)).toFixed(1) + '" y2="' + (cy + R * Math.sin(a)).toFixed(1) + '" class="hl-axis"/>';
      var lx = cx + (R + 16) * Math.cos(a), ly = cy + (R + 16) * Math.sin(a);
      // 左右两侧的标签改为朝内对齐，防止被 SVG 边缘裁掉（I/A 的分、E/C 的字母曾被裁）
      var cosA = Math.cos(a);
      var anchor = cosA > 0.35 ? "end" : cosA < -0.35 ? "start" : "middle";
      labels += '<text x="' + lx.toFixed(1) + '" y="' + ly.toFixed(1) + '" class="hl-label" text-anchor="' + anchor + '" dominant-baseline="middle">' +
        esc(d.k + " " + d.label) + ' ' + d.value + "</text>";
    });
    var poly = dims.map(function (d, i) { return pt(i, d.value); }).join(" ");
    box.innerHTML =
      '<svg viewBox="0 0 240 240" role="img" aria-label="霍兰德六维得分雷达图">' +
      rings + axes +
      '<polygon points="' + poly + '" class="hl-poly"/>' +
      labels + "</svg>";
  }

  /* ============================================================
     背景音乐：点击「进入」后自动播放，右下角悬浮开关
     ============================================================ */
  var bgm = $("#bgm"), bgmBtn = $("#bgmBtn");
  var bgmReady = false, bgmPlaying = false, bgmKicked = false, bgmDucked = false;
  var FADE = 5, TARGET_VOL = 0.55, fadeOutArmed = false;
  function ramp(to, dur) {
    if (!bgm) return;
    var from = bgm.volume, t0 = performance.now();
    (function step(now) {
      var k = Math.min(1, (now - t0) / (dur * 1000));
      bgm.volume = from + (to - from) * k;
      if (k < 1) requestAnimationFrame(step);
    })(t0);
  }
  if (bgm && bgmBtn) {
    bgm.addEventListener("canplaythrough", function () {
      bgmReady = true;
      bgmBtn.hidden = false;
      // 用户已交互过但音频当时未就绪：就绪后立即补播
      if (bgmKicked && !bgmPlaying) bgm.play().catch(function () {});
    });
    bgm.addEventListener("error", function () { bgmBtn.hidden = true; });
    bgm.volume = 0;
    bgmBtn.addEventListener("click", function () {
      if (!bgmReady) return;
      if (bgmPlaying) { bgm.pause(); } else { bgm.play().catch(function () {}); }
    });
    // 每次开播（含循环重启）：5 秒淡入到目标音量
    bgm.addEventListener("play", function () {
      bgmPlaying = true; bgmBtn.classList.add("is-on");
      fadeOutArmed = true;
      ramp(TARGET_VOL, FADE);
    });
    bgm.addEventListener("pause", function () { bgmPlaying = false; bgmBtn.classList.remove("is-on"); });
    // 末尾 5 秒淡出，随后循环回到开头再淡入
    bgm.addEventListener("timeupdate", function () {
      if (!fadeOutArmed || !bgm.duration) return;
      var remain = bgm.duration - bgm.currentTime;
      if (remain <= FADE) { fadeOutArmed = false; ramp(0, Math.max(remain, 0.5)); }
    });
  }
  function bgmStart() {
    // 不依赖 canplaythrough：慢网（尤其手机）流式边下边播
    if (bgm && !bgmPlaying) bgm.play().catch(function () {});
  }
  // 切走再回来（去外部作品页/推文页后返回）：音乐无条件续播
  // 注意：不判断 bgmPlaying——手机切后台时音频状态可能不上报，保守直接 play
  document.addEventListener("visibilitychange", function () {
    if (!document.hidden && bgmKicked && bgm) {
      bgm.play().catch(function () {});
    }
  });
  // 加载页尝试自动播放；浏览器若拦截，则在首次点击 / 触摸 / 按键时开播
  if (bgm) {
    bgm.play().catch(function () {
      var kick = function () {
        bgmKicked = true;
        bgmStart();
        window.removeEventListener("pointerdown", kick);
        window.removeEventListener("keydown", kick);
      };
      window.addEventListener("pointerdown", kick);
      window.addEventListener("keydown", kick);
    });
  }

  /* ============================================================
     人格小剧场：情绪状态机 + 配音 + 神态联动
     ============================================================ */
  function buildVn() {
    var V = S.profile.vn, box = $("#vn");
    if (!V || !box) return;
    var idx = 0;
    var img = $("#vnImg"), text = $("#vnText"), name = $("#vnName"),
        prog = $("#vnProg"), badge = $("#vnBadge"), chips = $("#vnChips"),
        kwBox = $("#vnKw");
    var voice = new Audio();
    voice.preload = "auto";
    voice.volume = 0.95;
    // 预加载四状态配音与立绘：点击秒切不卡
    (V.states || []).forEach(function (st) {
      var a = new Audio(); a.preload = "auto"; a.src = st.voice; a.load();
      var pi = new Image(); pi.src = st.img;
    });
    name.textContent = V.name;
    // 情绪切换指令按钮
    V.states.forEach(function (st, i) {
      var b = el("button", "vn-chip", esc(st.label));
      b.type = "button";
      b.style.setProperty("--c", st.color);
      b.addEventListener("click", function (e) { e.stopPropagation(); show(i); });
      chips.appendChild(b);
    });
    function show(i) {
      idx = ((i % V.states.length) + V.states.length) % V.states.length;
      var st = V.states[idx];
      box.setAttribute("data-state", st.key);
      Array.prototype.forEach.call(chips.children, function (c, j) {
        c.classList.toggle("is-on", j === idx);
      });
      badge.textContent = st.label;
      badge.style.background = st.color;
      img.style.opacity = 0;
      var pre = new Image();
      pre.onload = function () {
        img.src = st.img;
        img.style.opacity = 1;
        img.classList.remove("vn-pop");
        void img.offsetWidth;
        img.classList.add("vn-pop");
      };
      pre.src = st.img;
      text.textContent = st.text;
      prog.textContent = (idx + 1) + " / " + V.states.length;
      // 形容词关键词：随台词逐个弹出
      kwBox.innerHTML = "";
      (st.keywords || []).forEach(function (k, i) {
        var chip = el("span", "", esc(k));
        kwBox.appendChild(chip);
        setTimeout(function () { chip.classList.add("is-on"); }, 520 + i * 480);
      });
      // 配音 + 口型律动；说话期间《稻香》自动暂停
      voice.pause();
      voice.currentTime = 0;
      voice.src = st.voice;
      img.classList.remove("vn-talking");
      if (bgmPlaying) { bgmDucked = true; ramp(0, 0.4); setTimeout(function () { bgm.pause(); }, 420); }
      voice.play().then(function () { img.classList.add("vn-talking"); }).catch(function () {});
      voice.onended = function () {
        img.classList.remove("vn-talking");
        if (bgmDucked) { bgmDucked = false; bgm.play().catch(function () {}); }
      };
    }
    box.addEventListener("click", function () { show(idx + 1); });
    box.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); show(idx + 1); }
    });
    // 离开小剧场板块：停配音，音乐自动恢复
    var secObs = new IntersectionObserver(function (es) {
      es.forEach(function (en) {
        if (!en.isIntersecting) {
          voice.pause();
          voice.currentTime = 0;
          img.classList.remove("vn-talking");
          if (bgmDucked) { bgmDucked = false; bgm.play().catch(function () {}); }
        }
      });
    }, { threshold: 0.15 });
    secObs.observe(box);
    show(0);
  }

  function init() {
    document.body.classList.add("booting");
    var started = false;
    function start() {
      if (started) return;
      started = true;
      document.body.classList.remove("booting");
      buildCoverText();
      observe();
    }

    buildProjects();
    buildGallery();
    buildAbout();
    buildPersona();
    buildHolland();
    buildVn();
    buildTimeline();
    buildSkills();
    buildContact();
    buildBot();
    nav();

    $("#enterBtn").addEventListener("click", function () { enterSite(false); bgmStart(); });
    window.addEventListener("keydown", function (e) {
      if (e.key === "Escape") { closeModal(); closeLightbox(); }
      if (modalIdx < 0) return;
      if (e.key === "ArrowLeft") openModal((modalIdx - 1 + S.projects.length) % S.projects.length);
      if (e.key === "ArrowRight") openModal((modalIdx + 1) % S.projects.length);
    });
    $("#modal").addEventListener("click", function (e) { if (e.target.id === "modal") closeModal(); });
    $("#lightbox").addEventListener("click", function (e) {
      if (e.target.id === "lightbox" || e.target.id === "lightboxImg") closeLightbox();
    });
    $("#lightboxClose").addEventListener("click", closeLightbox);

    var jumped = !!(location.hash && location.hash.length > 1);
    if (jumped) {
      var lb = $("#loader");
      if (lb) lb.style.display = "none";
      var g0 = $("#gate");
      if (g0) g0.style.display = "none";
      enterSite(true);
      start();
      return;
    }
    document.body.classList.add("locked");
    // 入口页消失后，加载层才可见（防开屏闪物体）
    var gate = $("#gate"), gateBtn = $("#gateBtn");
    if (!reduce && gate && gateBtn) {
      gateBtn.addEventListener("click", function () {
        bgmKicked = true;
        bgmStart();
        // 关键时序：加载层先就位（藏在入口页下），入口页再淡出——杜绝封面背景闪帧
        var lb0 = $("#loader");
        if (lb0) lb0.style.visibility = "visible";
        gate.classList.add("is-off");
        setTimeout(function () { gate.style.display = "none"; }, 650);
        runLoader(start);
      });
    } else {
      if (gate) gate.style.display = "none";
      var lb1 = $("#loader");
      if (lb1) lb1.style.visibility = "visible";
      runLoader(start);
    }
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
