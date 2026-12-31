"use strict";
var DAYS_AR = ["الأحد","الاثنين","الثلاثاء","الأربعاء","الخميس","الجمعة","السبت"];
var CONTACT_EMAIL_PARTS = []; // يُفعّل بريد التواصل لاحقًا

function dayName(offset, now) {
  var d = now ? new Date(now) : new Date();
  d.setDate(d.getDate() + (offset || 0));
  return DAYS_AR[d.getDay()];
}
function marketMatches(card, f) {
  if (f.type && card.type !== f.type) return false;
  if (f.wilaya && card.wilaya !== f.wilaya) return false;
  if (f.day && card.days.indexOf(f.day) === -1) return false;
  if (f.q && card.name.indexOf(f.q) === -1) return false;
  return true;
}
function filterMarkets(cards, f) {
  return cards.filter(function (c) { return marketMatches(c, f); });
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = { DAYS_AR: DAYS_AR, dayName: dayName, marketMatches: marketMatches, filterMarkets: filterMarkets };
}

if (typeof document !== "undefined") {
  // Scroll reveal (progressive enhancement): the hidden initial state is only
  // applied after JS adds .js-reveal to <html>, so no-JS visitors see everything.
  // Runs immediately (script is deferred, DOM above it is parsed) to avoid a flash.
  (function initReveal() {
    var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced || !("IntersectionObserver" in window)) return;
    var candidates = Array.prototype.slice.call(document.querySelectorAll(
      "main section, main .card, main .lead, main .hero, main .toc, main details, main table, main .filters, main .tip-banner, main form"
    ));
    // Keep only innermost blocks so nested elements don't animate twice.
    var targets = candidates.filter(function (el) {
      return !candidates.some(function (other) { return other !== el && el.contains(other); });
    });
    if (!targets.length) return;
    document.documentElement.classList.add("js-reveal");
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var el = entry.target;
        observer.unobserve(el); // once revealed, stays revealed (filters included)
        el.classList.add("is-visible");
        // After the reveal, drop the reveal classes so hover transitions stay snappy.
        window.setTimeout(function () {
          el.classList.remove("reveal", "is-visible");
          el.style.transitionDelay = "";
        }, 800);
      });
    }, { threshold: 0.08, rootMargin: "0px 0px -6% 0px" });
    targets.forEach(function (el, i) {
      el.classList.add("reveal");
      // Gentle stagger for siblings entering together, capped so nothing lags.
      var siblings = el.parentElement ? Array.prototype.indexOf.call(el.parentElement.children, el) : i;
      el.style.transitionDelay = Math.min(siblings, 5) * 60 + "ms";
      observer.observe(el);
    });
  })();

  // Header: nav toggle, active-page state, search shortcut.
  // .js-nav is added only by JS, so without JS the nav stays visible.
  (function initHeader() {
    var header = document.querySelector(".site-header");
    if (!header) return;
    document.documentElement.classList.add("js-nav");
    header.classList.add("nav-open");
    var toggle = header.querySelector(".nav-toggle");
    if (toggle) {
      toggle.addEventListener("click", function () {
        var open = header.classList.toggle("nav-open");
        toggle.setAttribute("aria-expanded", open ? "true" : "false");
      });
    }
    var path = window.location.pathname;
    var key = null;
    if (/\/(index\.html)?$/.test(path)) key = "home";
    else if (/cars\.html$/.test(path)) key = "cars";
    else if (/livestock\.html$/.test(path)) key = "livestock";
    else if (/general\.html$/.test(path)) key = "general";
    else if (/by-day\.html$/.test(path)) key = "by-day";
    else if (/\/guides\//.test(path)) key = "guides";
    else if (/\/tools\//.test(path)) key = "tool";
    else if (/\/markets\//.test(path)) {
      if (document.querySelector(".chip-cars")) key = "cars";
      else if (document.querySelector(".chip-livestock")) key = "livestock";
      else if (document.querySelector(".chip-general")) key = "general";
    }
    if (key) {
      var link = header.querySelector('[data-nav="' + key + '"]');
      if (link) { link.classList.add("active"); link.setAttribute("aria-current", "page"); }
    }
    var searchLink = header.querySelector('a[href="#market-search"]');
    var searchInput = document.getElementById("f-q");
    if (searchLink && searchInput) {
      searchLink.addEventListener("click", function () {
        window.setTimeout(function () { searchInput.focus({ preventScroll: true }); }, 350);
      });
    }
  })();

  document.addEventListener("DOMContentLoaded", function () {
    var grid = document.getElementById("market-grid");
    if (grid) {
      var cards = Array.prototype.map.call(grid.querySelectorAll(".market-card"), function (el) {
        return { el: el, type: el.getAttribute("data-type"), wilaya: el.getAttribute("data-wilaya"),
                 days: (el.getAttribute("data-days") || "").split(","), name: el.getAttribute("data-name") || "" };
      });
      var q = document.getElementById("f-q"), type = document.getElementById("f-type"),
          wilaya = document.getElementById("f-wilaya"), day = document.getElementById("f-day"),
          count = document.getElementById("f-count");
      function apply() {
        var f = { q: q ? q.value.trim() : "", type: type ? type.value : "",
                  wilaya: wilaya ? wilaya.value : "", day: day ? day.value : "" };
        var visible = filterMarkets(cards, f);
        cards.forEach(function (c) { c.el.style.display = visible.indexOf(c) !== -1 ? "" : "none"; });
        if (count) {
          var msg = visible.length
            ? "يظهر الآن " + visible.length + " سوقًا موثقًا مطابقًا لاختيارك."
            : "لا سوق موثقًا مطابقًا لاختيارك بعد. جرّب يومًا أو ولاية أخرى، أو أخبرنا بسوق منطقتك من صفحة الاتصال.";
          count.innerHTML = '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="m8.5 12.5 2.5 2.5 4.5-5"/></svg><span>' + msg + "</span>";
        }
      }
      [q, type, wilaya, day].forEach(function (el) {
        if (el) { el.addEventListener("input", apply); el.addEventListener("change", apply); }
      });
      var todayBtn = document.getElementById("f-today"), tomorrowBtn = document.getElementById("f-tomorrow"),
          resetBtn = document.getElementById("f-reset");
      if (todayBtn) todayBtn.addEventListener("click", function () { if (day) day.value = dayName(0); apply(); });
      if (tomorrowBtn) tomorrowBtn.addEventListener("click", function () { if (day) day.value = dayName(1); apply(); });
      if (resetBtn) resetBtn.addEventListener("click", function () {
        if (q) q.value = ""; if (type) type.value = ""; if (wilaya) wilaya.value = ""; if (day) day.value = ""; apply();
      });
      apply();
    }

    var form = document.getElementById("contact-form");
    if (form) {
      var fields = ["name", "email", "kind"];
      fields.forEach(function (n) {
        var el = form.elements[n], saved = null;
        try { saved = localStorage.getItem("aswaq-" + n); } catch (e) {}
        if (el && saved) el.value = saved;
      });
      function buildMessage() {
        var name = form.elements.name.value.trim(), email = form.elements.email.value.trim(),
            kind = form.elements.kind.value, market = form.elements.market.value.trim(),
            msg = form.elements.message.value.trim();
        var lines = ["السلام عليكم،", "نوع الرسالة: " + kind];
        if (market) lines.push("السوق: " + market);
        lines.push("", msg || "(اكتب رسالتك هنا)", "");
        if (name) lines.push("الاسم: " + name);
        if (email) lines.push("بريد الرد: " + email);
        return lines.join("\n");
      }
      function refresh() {
        document.getElementById("msg-preview").value = buildMessage();
        fields.forEach(function (n) {
          try { localStorage.setItem("aswaq-" + n, form.elements[n].value); } catch (e) {}
        });
      }
      form.addEventListener("input", refresh);
      refresh();
      document.getElementById("copy-msg").addEventListener("click", function () {
        var text = buildMessage(), status = document.getElementById("copy-status");
        function done() { status.textContent = "نُسخت الرسالة. بريد التواصل سيُفعّل قريبًا، فاحتفظ بها أو أرسلها عبر قنواتك المعتادة."; }
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).then(done, function () {
            document.getElementById("msg-preview").select(); document.execCommand("copy"); done();
          });
        } else {
          document.getElementById("msg-preview").select(); document.execCommand("copy"); done();
        }
      });
      document.getElementById("clear-msg").addEventListener("click", function () {
        fields.forEach(function (n) { try { localStorage.removeItem("aswaq-" + n); } catch (e) {} });
        form.elements.name.value = ""; form.elements.email.value = "";
        document.getElementById("copy-status").textContent = "مُسحت البيانات المحفوظة في متصفحك.";
        refresh();
      });
    }
  });
}
