(function () {
  "use strict";

  // 1. Theme toggle (light <-> dark, zero smear)
  var themeBtn = document.getElementById("theme-toggle");

  function getResolvedMode() {
    var explicit = document.documentElement.dataset.mode;
    if (explicit === "light" || explicit === "dark") return explicit;
    return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  }

  function syncThemeLabel() {
    if (!themeBtn) return;
    var mode = getResolvedMode();
    var nextLabel = mode === "dark" ? "Switch to light mode" : "Switch to dark mode";
    themeBtn.setAttribute("aria-label", nextLabel);
    themeBtn.setAttribute("title", nextLabel);
  }

  function flipTheme(nextMode) {
    var style = document.createElement("style");
    style.textContent = "*,*::before,*::after{transition:none !important}";
    document.head.appendChild(style);
    void document.body.offsetHeight;

    document.documentElement.dataset.mode = nextMode;
    try {
      localStorage.setItem("ap-color-mode", nextMode);
    } catch (e) {}
    syncThemeLabel();

    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        style.remove();
      });
    });
  }

  if (themeBtn) {
    syncThemeLabel();
    themeBtn.addEventListener("click", function () {
      flipTheme(getResolvedMode() === "dark" ? "light" : "dark");
    });
  }

  // 2. Email copy link (preserves mailto: for no-JS)
  var emailLink = document.querySelector("[data-copy-email]");
  var copyFeedback = document.querySelector(".copy-feedback");
  if (emailLink) {
    var copyTimer = null;
    emailLink.addEventListener("click", function (event) {
      var email = emailLink.getAttribute("data-copy-email");
      if (!email || !navigator.clipboard || !navigator.clipboard.writeText) return;
      event.preventDefault();
      navigator.clipboard.writeText(email).then(function () {
        if (copyFeedback) {
          copyFeedback.textContent = "Copied";
          if (copyTimer) clearTimeout(copyTimer);
          copyTimer = setTimeout(function () {
            copyFeedback.textContent = "";
          }, 1600);
        }
      });
    });
  }

  // 3. Shared dialog helpers (backdrop close, close buttons, focus return)
  var activeTrigger = null;

  function openModal(dlg, trigger) {
    if (!dlg || typeof dlg.showModal !== "function") return;
    activeTrigger = trigger || document.activeElement;
    dlg.showModal();
  }

  document.querySelectorAll("dialog.modal").forEach(function (dlg) {
    dlg.addEventListener("click", function (event) {
      if (event.target === dlg) {
        dlg.close();
      }
    });
    dlg.addEventListener("close", function () {
      if (activeTrigger && typeof activeTrigger.focus === "function") {
        activeTrigger.focus();
      }
      activeTrigger = null;
    });
    dlg.querySelectorAll("[data-close-dialog]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        dlg.close();
      });
    });
  });

  // 4. Project details modal
  var projDialog = document.getElementById("project-dialog");
  var projBody = document.getElementById("project-dialog-body");

  document.querySelectorAll("[data-open-project]").forEach(function (trigger) {
    trigger.addEventListener("click", function (event) {
      if (!projDialog || !projBody || typeof projDialog.showModal !== "function") return;
      var card = trigger.closest(".proj-card");
      var tpl = card ? card.querySelector("template.proj-template") : null;
      if (!tpl) return;
      event.preventDefault();
      projBody.innerHTML = "";
      projBody.appendChild(tpl.content.cloneNode(true));
      var titleEl = projBody.querySelector(".dlg-title");
      if (titleEl) titleEl.id = "project-dialog-title";
      openModal(projDialog, trigger);
    });
  });
})();
