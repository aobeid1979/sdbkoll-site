// Self-test: count the "nej" answers and show a result when all questions are answered.
(function () {
  "use strict";

  var questions = Array.prototype.slice.call(document.querySelectorAll(".q"));
  var total = questions.length;
  var progress = document.getElementById("progress");
  var result = document.getElementById("result");
  var title = document.getElementById("result-title");
  var text = document.getElementById("result-text");
  var cta = document.getElementById("result-cta");
  var mailLink = document.getElementById("mail-link");

  // Build an email with the visitor's answers, so the reply can start from
  // their actual gaps. The visitor sees the text and sends it themselves.
  function answersText(list, no) {
    var lines = questions.map(function (q, i) {
      var text = q.querySelector(".q-text").textContent;
      var answer = list[i] === "nej" ? "NEJ" : "Ja";
      return (i + 1) + ". " + text + " – " + answer;
    });
    var body = [
      "Hej Ammar!",
      "",
      "Jag har gjort självtestet på sdbkoll.se och vill veta mer.",
      "",
      "Mina svar (" + no + " nej av " + total + "):",
      lines.join("\n"),
      "",
      "Företag:",
      "Telefon:",
      "Bästa tid att nå mig:"
    ].join("\n");
    return body;
  }

  function mailHref(list, no) {
    var subject = "Självtest – " + no + " nej av " + total;
    // Line breaks as %0D%0A: some mail apps on Windows need CR+LF.
    var body = encodeURIComponent(answersText(list, no)).replace(/%0A/g, "%0D%0A");
    return "mailto:sdbkoll@sdbkoll.se?subject=" + encodeURIComponent(subject) + "&body=" + body;
  }

  var lastText = "";

  function answers() {
    return questions.map(function (q) {
      var pressed = q.querySelector('.ans[aria-pressed="true"]');
      return pressed ? pressed.getAttribute("data-value") : null;
    });
  }

  function update() {
    var list = answers();
    var answered = list.filter(Boolean).length;
    var no = list.filter(function (a) { return a === "nej"; }).length;

    progress.textContent = answered + " av " + total + " besvarade";

    if (answered < total) {
      result.hidden = true;
      return;
    }

    if (no === 0) {
      title.textContent = "Snyggt – ni verkar ha bra koll!";
      text.textContent = "Gör gärna testet igen när ni köper in nya produkter.";
      cta.hidden = true;
    } else if (no === 1) {
      title.textContent = "Nästan där – 1 lucka att täppa till";
      text.textContent = "Vill du ha hjälp med den? Hör av dig, så tittar vi på det tillsammans.";
      cta.hidden = false;
    } else {
      title.textContent = "Det finns " + no + " luckor";
      text.textContent = "Det är lättare att fixa än det låter. Skicka era säkerhetsdatablad, så gör jag en kemikalieförteckning åt er – gratis under testperioden.";
      cta.hidden = false;
    }
    if (mailLink) mailLink.href = mailHref(list, no);
    lastText = answersText(list, no);
    result.hidden = false;
  }

  questions.forEach(function (q) {
    var buttons = q.querySelectorAll(".ans");
    buttons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        buttons.forEach(function (b) { b.setAttribute("aria-pressed", String(b === btn)); });
        q.classList.add("answered");
        update();
      });
    });
  });

  var copyButton = document.getElementById("copy-answers");
  if (copyButton) {
    copyButton.addEventListener("click", function () {
      function done() {
        copyButton.textContent = "Kopierat ✓";
        setTimeout(function () { copyButton.textContent = "Kopiera svaren"; }, 2500);
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(lastText).then(done, function () { window.prompt("Kopiera texten:", lastText); });
      } else {
        window.prompt("Kopiera texten:", lastText);
      }
    });
  }

  document.getElementById("reset").addEventListener("click", function () {
    questions.forEach(function (q) {
      q.classList.remove("answered");
      q.querySelectorAll(".ans").forEach(function (b) { b.setAttribute("aria-pressed", "false"); });
    });
    update();
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  // Print a clean handout: empty boxes, not the visitor's own answers.
  document.getElementById("print").addEventListener("click", function () {
    window.print();
  });

  document.getElementById("y").textContent = new Date().getFullYear();
  update();
})();
