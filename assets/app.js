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
        if (count) count.textContent = visible.length
          ? "يظهر الآن " + visible.length + " سوقًا موثقًا مطابقًا لاختيارك."
          : "لا سوق موثقًا مطابقًا لاختيارك بعد. جرّب يومًا أو ولاية أخرى، أو أخبرنا بسوق منطقتك من صفحة الاتصال.";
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
