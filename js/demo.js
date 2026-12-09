// Animated demo on the start page: a safety data sheet (PDF) is "read"
// and the chemical inventory fills in, one product at a time, then restarts.
(function () {
  "use strict";

  var products = [
    { name: "Avfettningsmedel", file: "avfettning_SDB.pdf", tag: "ok", label: "Aktuellt" },
    { name: "Skärvätska", file: "skarvatska_SDB.pdf", tag: "ok", label: "Aktuellt" },
    { name: "Tvåkomponentslack", file: "2k-lack_SDB.pdf", tag: "warn", label: "Ses över snart" },
    { name: "Rostlösare", file: "rostlosare_SDB.pdf", tag: "bad", label: "För gammalt (2019)" }
  ];

  var demo = document.getElementById("demo");
  if (!demo) return;

  var fileEl = document.getElementById("demo-file");
  var fileName = document.getElementById("demo-file-name");
  var bar = document.getElementById("demo-bar");
  var status = document.getElementById("demo-status");
  var rows = document.getElementById("demo-rows");
  var count = document.getElementById("demo-count");

  function addRow(p) {
    var row = document.createElement("div");
    row.className = "row demo-row";
    var name = document.createElement("span");
    name.textContent = p.name;
    var tag = document.createElement("span");
    tag.className = "tag " + p.tag;
    tag.textContent = p.label;
    row.appendChild(name);
    row.appendChild(tag);
    rows.appendChild(row);
    count.textContent = rows.children.length;
  }

  // Visitors who prefer less motion see the finished list, without animation.
  if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    products.forEach(addRow);
    status.textContent = "Kemikalieförteckningen är klar";
    bar.style.width = "100%";
    return;
  }

  function wait(ms) {
    return new Promise(function (resolve) { setTimeout(resolve, ms); });
  }

  // Wait while the browser tab is hidden, so the demo does not run unseen.
  function whenVisible() {
    if (!document.hidden) return Promise.resolve();
    return new Promise(function (resolve) {
      document.addEventListener("visibilitychange", function onChange() {
        if (!document.hidden) {
          document.removeEventListener("visibilitychange", onChange);
          resolve();
        }
      });
    });
  }

  async function readOne(p) {
    await whenVisible();
    fileName.textContent = p.file;
    bar.style.transition = "none";
    bar.style.width = "0%";
    fileEl.classList.add("in");
    status.textContent = "Läser säkerhetsdatablad…";
    await wait(500);
    bar.style.transition = "width 1.1s ease";
    bar.style.width = "100%";
    await wait(1200);
    status.textContent = "Klart ✓ " + p.name + " tillagd";
    fileEl.classList.remove("in");
    addRow(p);
    await wait(900);
  }

  async function loop() {
    for (;;) {
      rows.textContent = "";
      count.textContent = "0";
      status.textContent = "Släpp ett säkerhetsdatablad här";
      await wait(900);
      for (var i = 0; i < products.length; i++) {
        await readOne(products[i]);
      }
      status.textContent = "Kemikalieförteckningen är klar";
      await wait(4000);
    }
  }

  loop();
})();
