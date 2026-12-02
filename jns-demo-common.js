/* JNS 体験デモ共通スクリプト（大教室投影モード＋サイレント・チョイス2択ミニ体験） */
(function () {
  var STORAGE_KEY = "jns_projector_mode";

  function applyProjectorState(isOn, btn) {
    document.body.classList.toggle("jns-projector-mode", isOn);
    if (btn) {
      btn.setAttribute("aria-pressed", isOn ? "true" : "false");
      btn.textContent = isOn ? "🖥️ 大教室投影モード：ON" : "🖥️ 大教室投影モード：OFF";
    }
  }

  function initTopbar() {
    var saved = false;
    try {
      saved = localStorage.getItem(STORAGE_KEY) === "1";
    } catch (e) {
      saved = false;
    }

    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "jns-ext-proj-btn";
    btn.addEventListener("click", function () {
      var next = !document.body.classList.contains("jns-projector-mode");
      applyProjectorState(next, btn);
      try {
        localStorage.setItem(STORAGE_KEY, next ? "1" : "0");
      } catch (e) {
        /* ignore storage errors */
      }
    });

    var backLink = document.querySelector('a[href="index.html"]');
    if (backLink && backLink.parentElement) {
      var bar = backLink.parentElement;
      bar.classList.add("jns-ext-topbar");
      bar.style.marginBottom = "";
      bar.appendChild(btn);
    } else {
      var container = document.querySelector("main.container") || document.querySelector("main") || document.body;
      var rightBar = document.createElement("div");
      rightBar.className = "jns-ext-topbar jns-ext-topbar-right";
      rightBar.appendChild(btn);
      container.insertBefore(rightBar, container.firstChild);
    }

    applyProjectorState(saved, btn);
  }

  function initSilentChoiceQuizzes() {
    var sections = document.querySelectorAll(".jns-ext-section");
    sections.forEach(function (sec) {
      var buttons = sec.querySelectorAll(".jns-ext-choice");
      var results = sec.querySelectorAll(".jns-ext-result");
      buttons.forEach(function (btn) {
        btn.addEventListener("click", function () {
          var target = btn.getAttribute("data-choice");
          buttons.forEach(function (b) {
            b.classList.toggle("is-selected", b === btn);
          });
          results.forEach(function (res) {
            var match = res.getAttribute("data-for") === target;
            res.classList.toggle("is-visible", match);
          });
        });
      });
    });
  }

  function initChoiceGridHighlights() {
    var grids = document.querySelectorAll(".choice-grid");
    grids.forEach(function (grid) {
      var btns = Array.prototype.slice.call(grid.children).filter(function (el) {
        return el.tagName === "BUTTON";
      });
      btns.forEach(function (btn) {
        btn.addEventListener("click", function () {
          btns.forEach(function (b) {
            b.classList.toggle("is-selected", b === btn);
          });
        });
      });
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", function () {
      initTopbar();
      initSilentChoiceQuizzes();
      initChoiceGridHighlights();
    });
  } else {
    initTopbar();
    initSilentChoiceQuizzes();
    initChoiceGridHighlights();
  }
})();
