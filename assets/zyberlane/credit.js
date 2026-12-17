/* Zyberlane credit layer for this concept showcase.
   Runs after the site's own hydration and only touches contact/credit spots. */
(function () {
  "use strict";

  // Wall cards now open our own live sites, so nothing is neutralised here.
  var AUTHOR_SITES = [
    "https://none.invalid"
  ];

  var ICON_MAIL =
    '<svg viewBox="0 0 16 16" width="12" height="12" aria-hidden="true">' +
    '<rect x="1.6" y="3.4" width="12.8" height="9.2" rx="1.8" fill="none" stroke="currentColor" stroke-width="1.4"/>' +
    '<path d="M2.2 4.6 8 8.9l5.8-4.3" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/></svg>';

  var ICON_GLOBE =
    '<svg viewBox="0 0 16 16" width="12" height="12" aria-hidden="true">' +
    '<circle cx="8" cy="8" r="6.2" fill="none" stroke="currentColor" stroke-width="1.4"/>' +
    '<path d="M1.9 8h12.2M8 1.8c1.9 1.8 2.9 4 2.9 6.2S9.9 12.4 8 14.2C6.1 12.4 5.1 10.2 5.1 8S6.1 3.6 8 1.8Z" fill="none" stroke="currentColor" stroke-width="1.2"/></svg>';

  function normalise(href) {
    return String(href)
      .replace(/^mailto:/i, "")
      .replace(/^https?:\/\//i, "")
      .replace(/^www\./i, "")
      .replace(/\/+$/, "")
      .toLowerCase();
  }

  function isAuthorSite(href) {
    if (!href || href.charAt(0) === "#") return false;
    var value = normalise(href);
    for (var i = 0; i < AUTHOR_SITES.length; i++) {
      if (value === AUTHOR_SITES[i] || value.indexOf(AUTHOR_SITES[i] + "/") === 0) return true;
    }
    return false;
  }

  function neutraliseLinks(root) {
    var links = root.querySelectorAll("a[href]");
    for (var i = 0; i < links.length; i++) {
      var link = links[i];
      if (link.classList.contains("zl-link")) continue;
      if (!isAuthorSite(link.getAttribute("href"))) continue;
      link.removeAttribute("href");
      link.removeAttribute("target");
      link.removeAttribute("rel");
      link.setAttribute("data-zl-blocked", "");
      link.setAttribute("aria-disabled", "true");
    }
  }

  function makeLink(className, href, label, icon) {
    var link = document.createElement("a");
    link.className = className + " zl-link";
    link.href = href;
    if (href.indexOf("mailto:") !== 0) {
      link.target = "_blank";
      link.rel = "noopener noreferrer";
    }
    if (icon) {
      var iconWrap = document.createElement("span");
      iconWrap.className = "footer-social-icon";
      iconWrap.innerHTML = icon;
      link.appendChild(iconWrap);
    }
    var text = document.createElement("span");
    text.textContent = label;
    link.appendChild(text);
    return link;
  }

  function swapNav() {
    var nav = document.querySelector(".nav-social-links");
    if (!nav || nav.querySelector(".zl-link")) return;
    var items = [
      ["Work", "#projects"],
      ["About", "#about"],
      ["Contact", "#contact"]
    ];
    for (var i = 0; i < items.length; i++) {
      var link = document.createElement("a");
      link.className = "nav-link zl-link";
      link.href = items[i][1];
      link.textContent = items[i][0];
      nav.appendChild(link);
    }
  }

  function swapContactSocials() {
    var row = document.querySelector(".contact-socials");
    if (!row || row.querySelector(".zl-link")) return;
    row.appendChild(makeLink("contact-social-link", "mailto:contact@zyberlane.com", "Email"));
    row.appendChild(makeLink("contact-social-link", "https://zyberlane.com", "Website"));
  }

  function swapFooterPills() {
    var row = document.querySelector(".footer-social-pills");
    if (!row || row.querySelector(".zl-link")) return;
    row.appendChild(
      makeLink("footer-social-pill", "mailto:contact@zyberlane.com", "contact@zyberlane.com", ICON_MAIL)
    );
    row.appendChild(makeLink("footer-social-pill", "https://zyberlane.com", "zyberlane.com", ICON_GLOBE));
  }

  function buildCreditBar() {
    var bar = document.createElement("div");
    bar.className = "zl-credit";
    bar.innerHTML =
      '<p class="zl-credit-note">Concept project</p>' +
      '<div class="zl-credit-right">' +
      '<a class="zl-presented zl-link" href="https://zyberlane.com" target="_blank" rel="noopener noreferrer">' +
      "Presented by Zyberlane <span aria-hidden=\"true\">↗</span></a>" +
      '<button class="zl-info" type="button" aria-haspopup="dialog" aria-controls="zl-credits-card" ' +
      'aria-label="Credits, terms, copyright and privacy">i</button>' +
      "</div>";
    return bar;
  }

  function buildCard() {
    var card = document.createElement("div");
    card.className = "zl-card";
    card.id = "zl-credits-card";
    card.setAttribute("role", "dialog");
    card.setAttribute("aria-modal", "true");
    card.setAttribute("aria-labelledby", "zl-credits-title");
    card.hidden = true;
    card.innerHTML =
      '<div class="zl-card-veil" data-zl-close></div>' +
      '<div class="zl-card-panel" role="document">' +
      '<div class="zl-card-head">' +
      '<div><p class="zl-card-kicker">Dilux Lane — AI-Native Builder &amp; Explorer</p>' +
      '<h2 class="zl-card-title" id="zl-credits-title">Credits, terms &amp; copyright</h2></div>' +
      '<button class="zl-card-close" type="button" data-zl-close>Close</button>' +
      "</div>" +
      '<div class="zl-card-block"><h3>Credits</h3>' +
      '<dl class="zl-credits-list">' +
      "<div><dt>Site and design</dt><dd>Dilux Lane</dd></div>" +
      "<div><dt>Motion</dt><dd>GSAP 3.13 with ScrollTrigger and Lenis, GreenSock and Studio Freight (standard licences)</dd></div>" +
      "<div><dt>Typefaces</dt><dd>Anton, Archivo, Inter and Newsreader, requested from Google Fonts (SIL Open Font License)</dd></div>" +
      "<div><dt>Media</dt><dd>Project films are screen captures of live sites built by Dilux Lane; the portrait and stills are his own</dd></div>" +
      "</dl></div>" +
      '<div class="zl-card-block"><h3>Terms of use</h3>' +
      "<p>This is the personal portfolio of Dilux Lane, published for portfolio and demonstration only. Nothing here is a commercial offer.</p>" +
      "<p>Service descriptions, project write-ups and experience notes are illustrative. The contact form is a demonstration and does not send anything.</p>" +
      "<p>The site is provided as it is, without warranty of any kind.</p></div>" +
      '<div class="zl-card-block"><h3>Copyright &amp; rights</h3>' +
      "<p>All original design, imagery, film and written content remain the property of their respective owner. Zyberlane claims no rights over it.</p>" +
      "<p>No commercial use is made of this recreation. No fee is charged and no advertising is shown.</p></div>" +
      '<div class="zl-card-block"><h3>Privacy</h3>' +
      "<p>There are no accounts, no analytics and no cookies set by this site. Nothing you type into the form is collected, stored or transmitted anywhere.</p></div>" +
      "</div>";
    return card;
  }

  function wireCard(card, opener) {
    var lastFocus = null;

    function close() {
      card.hidden = true;
      if (lastFocus && lastFocus.focus) lastFocus.focus();
    }

    card.addEventListener("click", function (event) {
      if (event.target.closest("[data-zl-close]")) close();
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && !card.hidden) close();
    });

    opener.addEventListener("click", function () {
      lastFocus = opener;
      card.hidden = false;
      var closeButton = card.querySelector(".zl-card-close");
      if (closeButton) closeButton.focus();
    });
  }

  function addFormNote() {
    var form = document.querySelector(".contact-form");
    if (!form || form.dataset.zlNoted) return;
    form.dataset.zlNoted = "1";
    var note = document.createElement("p");
    note.className = "zl-form-note";
    note.innerHTML =
      "This is a concept showcase, so the form is a demonstration and sends nothing. " +
      'Write to <a href="mailto:contact@zyberlane.com">contact@zyberlane.com</a> to reach Zyberlane.';
    form.appendChild(note);
  }

  function interceptForm() {
    document.addEventListener(
      "submit",
      function (event) {
        var form = event.target;
        if (!form || !form.classList || !form.classList.contains("contact-form")) return;
        event.preventDefault();
        event.stopPropagation();
        var note = form.querySelector(".zl-form-note");
        if (!note) return;
        note.classList.add("is-flash");
        window.setTimeout(function () {
          note.classList.remove("is-flash");
        }, 1600);
      },
      true
    );
  }

  function swapWordmark() {
    var map = [
      [".hero-echo-base", "base"],
      [".hero-echo-outline", "outline"]
    ];
    for (var i = 0; i < map.length; i++) {
      var el = document.querySelector(map[i][0] + ":not(.zl-wordmark)");
      if (!el || !el.parentNode) continue;
      el.style.visibility = "hidden";
      var word = document.createElement("div");
      word.className = map[i][0].slice(1) + " zl-wordmark zl-wordmark--" + map[i][1];
      word.textContent = "DILUX";
      word.setAttribute("aria-hidden", "true");
      el.parentNode.insertBefore(word, el.nextSibling);
    }
  }

  function apply() {
    swapWordmark();
    swapNav();
    swapContactSocials();
    swapFooterPills();
    addFormNote();
    neutraliseLinks(document);

    var footerCard = document.querySelector(".footer-card");
    var host = footerCard || document.querySelector(".site-footer") || document.body;
    var bar = document.querySelector(".zl-credit");
    if (!bar) {
      bar = buildCreditBar();
      host.appendChild(bar);
    }
    if (!document.querySelector(".zl-card")) {
      var card = buildCard();
      document.body.appendChild(card);
      var info = document.querySelector(".zl-info");
      if (info) wireCard(card, info);
      window.dispatchEvent(new Event("resize"));
    }
  }

  function start() {
    interceptForm();
    apply();

    var pending = null;
    var observer = new MutationObserver(function () {
      if (pending) return;
      pending = window.setTimeout(function () {
        pending = null;
        apply();
      }, 120);
    });
    observer.observe(document.body, { childList: true, subtree: true });
  }

  // React owns the markup this layer edits, so wait for the intro preloader to be
  // removed by the app itself: by then hydration has committed and effects have run.
  function hydrated() {
    try {
      if (document.querySelector(".eye-preloader")) return false;
      if (!document.documentElement.style.getPropertyValue("--echo-scale")) return false;
      return true;
    } catch (error) {
      return false;
    }
  }

  function whenHydrated(callback) {
    var started = Date.now();
    var quietSince = 0;
    (function poll() {
      var now = Date.now();
      if (hydrated()) {
        if (!quietSince) quietSince = now;
        if (now - quietSince > 250) {
          callback();
          return;
        }
      } else {
        quietSince = 0;
      }
      if (now - started > 9000) {
        callback();
        return;
      }
      window.setTimeout(poll, 80);
    })();
  }

  function boot() {
    whenHydrated(start);
  }

  if (document.readyState === "complete") {
    boot();
  } else {
    window.addEventListener("load", boot, { once: true });
  }
})();

/* ── intro overlay: DILUX [film] LANE → zoom, mirroring the Sayooj build ── */
(function () {
  if (window.__zlIntro) return;
  window.__zlIntro = true;

  var docEl = document.documentElement;

  function finishEarly() {
    docEl.classList.add("zl-done");
  }

  if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    finishEarly();
    return;
  }

  var EASE = "cubic-bezier(0.87,0,0.13,1)";
  var LETTER_DUR = 850;
  var LETTER_STAGGER = 20;
  var BOX_DUR = 750;
  var HOLD = 300;
  var OUT_DUR = 700;
  var MEDIA = "/videos/opt/intro-film.mp4";

  var cancelled = false;
  var running = [];

  function el(tag, cls) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    return n;
  }

  function wait(ms) {
    return new Promise(function (res) { window.setTimeout(res, ms); });
  }

  function anim(node, frames, dur, delay) {
    var a;
    try {
      a = node.animate(frames, {
        duration: dur,
        delay: delay || 0,
        easing: EASE,
        fill: "both"
      });
    } catch (error) {
      return Promise.resolve();
    }
    running.push(a);
    return a.finished.catch(function () {});
  }

  function build() {
    var root = el("div", "zl-intro");
    var inner = el("div", "zl-intro-inner");
    var start = el("div", "zl-intro-start");
    var box = el("div", "zl-intro-box");
    var boxInner = el("div", "zl-intro-box-inner");
    var media = el("div", "zl-intro-media");
    var vid = el("video");
    var end = el("div", "zl-intro-end");

    vid.muted = true;
    vid.loop = true;
    vid.autoplay = true;
    vid.playsInline = true;
    vid.setAttribute("muted", "");
    vid.setAttribute("playsinline", "");
    vid.setAttribute("preload", "auto");
    vid.src = MEDIA;

    function letters(word, host) {
      word.split("").forEach(function (ch) {
        var s = el("span", "zl-intro-letter");
        s.textContent = ch;
        host.appendChild(s);
      });
    }

    letters("DILUX", start);
    letters("LANE", end);

    media.appendChild(vid);
    boxInner.appendChild(media);
    box.appendChild(boxInner);
    inner.appendChild(start);
    inner.appendChild(box);
    inner.appendChild(end);
    root.appendChild(inner);
    document.body.appendChild(root);

    return {
      root: root,
      start: start,
      box: box,
      media: media,
      vid: vid,
      letters: [].slice.call(root.querySelectorAll(".zl-intro-letter"))
    };
  }

  function teardown(parts) {
    try {
      if (parts.vid) {
        parts.vid.pause();
        parts.vid.removeAttribute("src");
      }
      if (parts.root && parts.root.parentNode) parts.root.parentNode.removeChild(parts.root);
    } catch (error) {}
    finishEarly();
  }

  function skip(parts) {
    if (cancelled) return;
    cancelled = true;
    running.forEach(function (a) { try { a.cancel(); } catch (e) {} });
    teardown(parts);
  }

  function play(parts) {
    var onKey = function (e) {
      if (e.key === "Escape" || e.key === "Enter" || e.key === " ") skip(parts);
    };
    ["wheel", "touchmove", "keydown", "click"].forEach(function (type) {
      window.addEventListener(type, function () { skip(parts); }, { passive: true, once: true });
    });
    window.addEventListener("keydown", onKey);

    var letterWork = parts.letters.map(function (node, i) {
      return anim(node, [
        { transform: "translateY(150%)" },
        { transform: "translateY(0%)" }
      ], LETTER_DUR, i * LETTER_STAGGER);
    });

    Promise.all(letterWork)
      .then(function () {
        if (cancelled) return;
        return Promise.all([
          anim(parts.box, [{ width: "0em" }, { width: "1.15em" }], BOX_DUR),
          anim(parts.media, [{ width: "0%" }, { width: "100%" }], BOX_DUR),
          anim(parts.start, [{ transform: "translateX(0em)" }, { transform: "translateX(-0.06em)" }], BOX_DUR),
          anim(parts.end, [{ transform: "translateX(0em)" }, { transform: "translateX(0.06em)" }], BOX_DUR)
        ]);
      })
      .then(function () {
        if (cancelled) return;
        return wait(HOLD);
      })
      .then(function () {
        if (cancelled) return;
        return anim(parts.root, [
          { opacity: 1, transform: "scale(1)" },
          { opacity: 0, transform: "scale(1.08)" }
        ], OUT_DUR);
      })
      .then(function () {
        if (cancelled) return;
        teardown(parts);
      })
      .catch(function () {
        skip(parts);
      });
  }

  function startIntro() {
    var parts;
    try {
      parts = build();
    } catch (error) {
      finishEarly();
      return;
    }
    try {
      var p = parts.vid.play();
      if (p && p.catch) p.catch(function () {});
    } catch (error) {}
    play(parts);
  }

  if (document.body) {
    startIntro();
  } else if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", startIntro, { once: true });
  } else {
    startIntro();
  }
})();
