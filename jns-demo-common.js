/* JNS 体験デモ共通スクリプト（大教室投影モード・10秒タイマー・前後回ナビ・体験済み進捗記録） */
(function () {
  var PROJ_KEY = "jns_projector_mode";
  var DONE_KEY = "jns_demo_completed_v1";

  var LESSONS = [
    { file: "network_society_marketing_design.html", label: "第1回：情報ネットワーク社会の構造" },
    { file: "loss_aversion_marketing_design.html", label: "第2回①：損失回避とプロスペクト理論①" },
    { file: "reference_point_marketing_design.html", label: "第2回②：参照点依存性とプロスペクト理論①" },
    { file: "diminishing_sensitivity_marketing_design.html", label: "第3回：感応度逓減性と快楽編集" },
    { file: "probability_weighting_marketing_design.html", label: "第4回：確率加重関数と確率表示の倫理" },
    { file: "mental_accounting_marketing_design.html", label: "第5回：メンタルアカウンティング" },
    { file: "present_bias_marketing_design.html", label: "第6回：現在バイアスと双曲割引" },
    { file: "heuristics_choice_marketing_design.html", label: "第7回：System 1/2・ヒューリスティクス" },
    { file: "peak_end_marketing_design.html", label: "第8回：ピークエンドの法則" },
    { file: "framing_effect_marketing_design.html", label: "第9回：フレーミング効果とコピー設計" },
    { file: "anchoring_effect_marketing_design.html", label: "第10回：アンカリング効果と価格・UI" },
    { file: "default_effect_marketing_design.html", label: "第11回：デフォルト効果とナッジ設計" },
    { file: "social_scarcity_marketing_design.html", label: "第12回：社会的証明・希少性と倫理" },
    { file: "final_summary_marketing_design.html", label: "第13回：総まとめ 逆引き＆演習ツール" }
  ];

  function getCurrentFile() {
    var parts = (window.location.pathname || "").split("/");
    var name = parts[parts.length - 1] || "";
    if (!name) return "index.html";
    return name;
  }

  function findLessonIndex(file) {
    for (var i = 0; i < LESSONS.length; i++) {
      if (LESSONS[i].file === file) return i;
    }
    return -1;
  }

  function loadCompleted() {
    try {
      var raw = localStorage.getItem(DONE_KEY);
      if (!raw) return [];
      var arr = JSON.parse(raw);
      return Array.isArray(arr) ? arr : [];
    } catch (e) {
      return [];
    }
  }

  function saveCompleted(arr) {
    try {
      localStorage.setItem(DONE_KEY, JSON.stringify(arr));
    } catch (e) {
      /* ignore storage errors */
    }
  }

  function isCompleted(file) {
    return loadCompleted().indexOf(file) !== -1;
  }

  function setCompleted(file, done) {
    var arr = loadCompleted();
    var idx = arr.indexOf(file);
    if (done && idx === -1) {
      arr.push(file);
      saveCompleted(arr);
    } else if (!done && idx !== -1) {
      arr.splice(idx, 1);
      saveCompleted(arr);
    }
  }

  function applyProjectorState(isOn, btn) {
    document.body.classList.toggle("jns-projector-mode", isOn);
    if (btn) {
      btn.setAttribute("aria-pressed", isOn ? "true" : "false");
      btn.textContent = isOn ? "🖥️ 大教室投影モード：ON" : "🖥️ 大教室投影モード：OFF";
    }
  }

  function applyStatusBtn(btn, done) {
    if (!btn) return;
    btn.classList.toggle("is-done", done);
    btn.setAttribute("aria-pressed", done ? "true" : "false");
    btn.textContent = done ? "✅ 体験済み" : "⬜ 未体験";
  }

  function initTopbar(currentFile, lessonIdx) {
    var saved = false;
    try {
      saved = localStorage.getItem(PROJ_KEY) === "1";
    } catch (e) {
      saved = false;
    }

    var actions = document.createElement("div");
    actions.className = "jns-ext-topbar-actions";

    var statusBtn = null;
    if (lessonIdx !== -1) {
      statusBtn = document.createElement("button");
      statusBtn.type = "button";
      statusBtn.className = "jns-ext-status-btn";
      statusBtn.title = "クリックで体験済み／未体験を切り替え";
      applyStatusBtn(statusBtn, isCompleted(currentFile));
      statusBtn.addEventListener("click", function () {
        var next = !isCompleted(currentFile);
        setCompleted(currentFile, next);
        applyStatusBtn(statusBtn, next);
      });
      actions.appendChild(statusBtn);
    }

    var projBtn = document.createElement("button");
    projBtn.type = "button";
    projBtn.className = "jns-ext-proj-btn";
    projBtn.addEventListener("click", function () {
      var next = !document.body.classList.contains("jns-projector-mode");
      applyProjectorState(next, projBtn);
      try {
        localStorage.setItem(PROJ_KEY, next ? "1" : "0");
      } catch (e) {
        /* ignore storage errors */
      }
    });
    actions.appendChild(projBtn);

    if (lessonIdx !== -1) {
      var resetBtn = document.createElement("button");
      resetBtn.type = "button";
      resetBtn.className = "jns-ext-reset-btn";
      resetBtn.title = "体験デモを初期状態に戻す";
      resetBtn.textContent = "🔄 画面リセット";
      resetBtn.addEventListener("click", function () {
        window.location.reload();
      });
      actions.appendChild(resetBtn);
    }

    var backLink = document.querySelector('a[href="index.html"]');
    if (backLink && backLink.parentElement) {
      var bar = backLink.parentElement;
      bar.classList.add("jns-ext-topbar");
      bar.style.marginBottom = "";
      bar.appendChild(actions);
    } else {
      var container = document.querySelector("main.container") || document.querySelector("main") || document.querySelector(".container") || document.body;
      var rightBar = document.createElement("div");
      rightBar.className = "jns-ext-topbar jns-ext-topbar-right";
      rightBar.appendChild(actions);
      container.insertBefore(rightBar, container.firstChild);
    }

    applyProjectorState(saved, projBtn);
    return statusBtn;
  }

  function initSilentChoiceQuizzes(onInteract) {
    var sections = document.querySelectorAll(".jns-ext-section");
    sections.forEach(function (sec) {
      var quiz = sec.querySelector(".jns-ext-quiz");
      var prompt = sec.querySelector(".jns-ext-prompt");
      var choicesWrap = sec.querySelector(".jns-ext-choices");
      var buttons = sec.querySelectorAll(".jns-ext-choice");
      var results = sec.querySelectorAll(".jns-ext-result");

      var stopTimer = function () {};

      if (quiz && prompt && choicesWrap && !quiz.querySelector(".jns-ext-timer-wrap")) {
        var timerWrap = document.createElement("div");
        timerWrap.className = "jns-ext-timer-wrap";
        timerWrap.innerHTML =
          '<div class="jns-ext-timer-row">' +
            '<div class="jns-ext-timer-left">' +
              '<button type="button" class="jns-ext-timer-btn">⏱️ 3秒タイマー開始</button>' +
              '<div class="jns-ext-timer-modes" role="group" aria-label="タイマー秒数切替">' +
                '<button type="button" class="jns-ext-timer-mode is-active" data-sec="3">3秒</button>' +
                '<button type="button" class="jns-ext-timer-mode" data-sec="10">10秒</button>' +
              '</div>' +
            '</div>' +
            '<span class="jns-ext-timer-readout">残り 3.0秒</span>' +
          '</div>' +
          '<div class="jns-ext-timer-bar"><div class="jns-ext-timer-fill"></div></div>';
        prompt.insertAdjacentElement("afterend", timerWrap);

        var tBtn = timerWrap.querySelector(".jns-ext-timer-btn");
        var tReadout = timerWrap.querySelector(".jns-ext-timer-readout");
        var tFill = timerWrap.querySelector(".jns-ext-timer-fill");
        var modeBtns = timerWrap.querySelectorAll(".jns-ext-timer-mode");

        var totalMs = 3000;
        var intervalId = null;
        var remainingMs = totalMs;
        var lastTick = 0;

        function renderTimer(ms, running, done) {
          var secText = (Math.max(0, ms) / 1000).toFixed(1);
          var baseSec = Math.round(totalMs / 1000);
          var pct = Math.max(0, Math.min(100, (ms / totalMs) * 100));
          tFill.style.width = pct + "%";

          var isWarn = !done && ms <= Math.min(3000, totalMs * 0.4) && ms > 0;
          tFill.classList.toggle("is-warn", isWarn);
          tFill.classList.toggle("is-done", done);
          tReadout.classList.toggle("is-warn", isWarn);
          tReadout.classList.toggle("is-done", done);
          tBtn.classList.toggle("is-running", running);
          tBtn.classList.toggle("is-done", done);
          choicesWrap.classList.toggle("is-timer-done", done);

          if (done) {
            tReadout.textContent = "0.0秒（終了）";
            tBtn.textContent = "✅ 時間です！タップして結果を見よう（もう1回）";
          } else if (running) {
            tReadout.textContent = "残り " + secText + "秒";
            tBtn.textContent = "⏸️ 一時停止";
          } else if (ms < totalMs) {
            tReadout.textContent = "残り " + secText + "秒（停止中）";
            tBtn.textContent = "▶️ 再開する";
          } else {
            tReadout.textContent = "残り " + baseSec + ".0秒";
            tBtn.textContent = "⏱️ " + baseSec + "秒タイマー開始";
          }
        }

        stopTimer = function () {
          if (intervalId !== null) {
            clearInterval(intervalId);
            intervalId = null;
          }
          if (remainingMs > 0 && remainingMs < totalMs) {
            renderTimer(remainingMs, false, false);
          }
        };

        modeBtns.forEach(function (mb) {
          mb.addEventListener("click", function () {
            var sec = parseInt(mb.getAttribute("data-sec"), 10) || 3;
            if (intervalId !== null) {
              clearInterval(intervalId);
              intervalId = null;
            }
            totalMs = sec * 1000;
            remainingMs = totalMs;
            modeBtns.forEach(function (b) {
              b.classList.toggle("is-active", b === mb);
            });
            renderTimer(remainingMs, false, false);
          });
        });

        tBtn.addEventListener("click", function () {
          if (intervalId !== null) {
            stopTimer();
            return;
          }
          if (remainingMs <= 0) {
            remainingMs = totalMs;
          }
          lastTick = Date.now();
          renderTimer(remainingMs, true, false);
          intervalId = setInterval(function () {
            var now = Date.now();
            remainingMs -= (now - lastTick);
            lastTick = now;
            if (remainingMs <= 0) {
              remainingMs = 0;
              clearInterval(intervalId);
              intervalId = null;
              renderTimer(0, false, true);
            } else {
              renderTimer(remainingMs, true, false);
            }
          }, 100);
        });
      }

      buttons.forEach(function (btn) {
        btn.addEventListener("click", function () {
          stopTimer();
          var target = btn.getAttribute("data-choice");
          buttons.forEach(function (b) {
            b.classList.toggle("is-selected", b === btn);
          });
          results.forEach(function (res) {
            var match = res.getAttribute("data-for") === target;
            res.classList.toggle("is-visible", match);
          });
          if (onInteract) onInteract();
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

  function initCompletionTracking(currentFile, lessonIdx, statusBtn) {
    if (lessonIdx === -1) return null;

    function markDone() {
      if (!isCompleted(currentFile)) {
        setCompleted(currentFile, true);
        applyStatusBtn(statusBtn, true);
      }
    }

    var scope = document.querySelector("main") || document.querySelector(".container") || document.body;
    function handleEvent(e) {
      var el = e.target && e.target.closest ? e.target.closest("button, input, select") : null;
      if (!el) return;
      if (el.closest(".jns-ext-topbar") || el.closest(".jns-ext-nav") || el.classList.contains("jns-ext-timer-btn")) {
        return;
      }
      markDone();
    }
    scope.addEventListener("click", handleEvent);
    scope.addEventListener("change", handleEvent);
    scope.addEventListener("input", handleEvent);

    return markDone;
  }

  function createPrevNextNav(lessonIdx, includeIndexLink, position) {
    var prev = lessonIdx > 0 ? LESSONS[lessonIdx - 1] : null;
    var next = lessonIdx < LESSONS.length - 1 ? LESSONS[lessonIdx + 1] : null;

    var nav = document.createElement("nav");
    nav.className = "jns-ext-nav " + (position === "top" ? "jns-ext-nav-top" : "jns-ext-nav-bottom");
    nav.setAttribute("aria-label", position === "top" ? "前後回ナビゲーション（上部）" : "前後回ナビゲーション（下部）");

    if (prev) {
      var aPrev = document.createElement("a");
      aPrev.className = "jns-ext-nav-link is-prev";
      aPrev.href = prev.file;
      aPrev.innerHTML = '<span class="jns-ext-nav-dir">← 前の回</span><span class="jns-ext-nav-title">' + prev.label + '</span>';
      nav.appendChild(aPrev);
    } else {
      var spPrev = document.createElement("span");
      spPrev.className = "jns-ext-nav-spacer";
      nav.appendChild(spPrev);
    }

    if (includeIndexLink) {
      var aIdx = document.createElement("a");
      aIdx.className = "jns-ext-nav-link is-index";
      aIdx.href = "index.html";
      aIdx.textContent = "📋 体験デモ一覧";
      nav.appendChild(aIdx);
    } else {
      var spCenter = document.createElement("span");
      spCenter.className = "jns-ext-nav-spacer";
      nav.appendChild(spCenter);
    }

    if (next) {
      var aNext = document.createElement("a");
      aNext.className = "jns-ext-nav-link is-next";
      aNext.href = next.file;
      aNext.innerHTML = '<span class="jns-ext-nav-dir">次の回 →</span><span class="jns-ext-nav-title">' + next.label + '</span>';
      nav.appendChild(aNext);
    } else {
      var spNext = document.createElement("span");
      spNext.className = "jns-ext-nav-spacer";
      nav.appendChild(spNext);
    }

    return nav;
  }

  function initPrevNextNav(lessonIdx) {
    if (lessonIdx === -1) return;

    var topbar = document.querySelector(".jns-ext-topbar");
    if (topbar && topbar.parentElement && !document.querySelector(".jns-ext-nav-top")) {
      var topNav = createPrevNextNav(lessonIdx, false, "top");
      topbar.parentElement.insertBefore(topNav, topbar.nextSibling);
    }

    if (!document.querySelector(".jns-ext-nav-bottom")) {
      var bottomNav = createPrevNextNav(lessonIdx, true, "bottom");
      var footer = document.querySelector("footer");
      if (footer && footer.parentElement) {
        footer.parentElement.insertBefore(bottomNav, footer);
      } else {
        document.body.appendChild(bottomNav);
      }
    }
  }

  function initIndexProgress() {
    var tipBox = document.querySelector(".tip-box");
    var grid = document.getElementById("demoGrid");
    if (!grid) return;

    var panel = document.createElement("section");
    panel.className = "jns-ext-progress";
    panel.setAttribute("aria-label", "体験進捗");
    panel.innerHTML =
      '<div class="jns-ext-progress-head">' +
        '<span class="jns-ext-progress-title">📈 あなたの体験進捗（復習用・自動記録）</span>' +
        '<div class="jns-ext-progress-right">' +
          '<span class="jns-ext-progress-count" id="jnsProgressCount">0 / ' + LESSONS.length + ' 完了</span>' +
          '<button type="button" class="jns-ext-progress-reset" id="jnsProgressReset">進捗をリセット</button>' +
        '</div>' +
      '</div>' +
      '<div class="jns-ext-progress-bar"><div class="jns-ext-progress-fill" id="jnsProgressFill"></div></div>';

    if (tipBox && tipBox.parentElement) {
      tipBox.insertAdjacentElement("afterend", panel);
    } else {
      grid.parentElement.insertBefore(panel, grid);
    }

    function renderProgress() {
      var completed = loadCompleted();
      var validSet = {};
      LESSONS.forEach(function (l) {
        if (completed.indexOf(l.file) !== -1) validSet[l.file] = true;
      });
      var doneCount = Object.keys(validSet).length;
      var pct = Math.round((doneCount / LESSONS.length) * 100);

      var countEl = document.getElementById("jnsProgressCount");
      var fillEl = document.getElementById("jnsProgressFill");
      if (countEl) countEl.textContent = doneCount + " / " + LESSONS.length + " 完了（" + pct + "%）";
      if (fillEl) fillEl.style.width = pct + "%";

      var cards = grid.querySelectorAll(".card");
      cards.forEach(function (card) {
        var href = card.getAttribute("href") || "";
        var badge = card.querySelector(".badge");
        var topWrap = card.querySelector(".jns-ext-card-top");
        if (badge && !topWrap) {
          topWrap = document.createElement("div");
          topWrap.className = "jns-ext-card-top";
          badge.parentElement.insertBefore(topWrap, badge);
          topWrap.appendChild(badge);
        }
        var existingDone = card.querySelector(".jns-ext-done-badge");
        if (validSet[href]) {
          card.classList.add("is-completed");
          if (!existingDone && topWrap) {
            var doneBadge = document.createElement("span");
            doneBadge.className = "jns-ext-done-badge";
            doneBadge.textContent = "✅ 体験済み";
            topWrap.appendChild(doneBadge);
          }
        } else {
          card.classList.remove("is-completed");
          if (existingDone) existingDone.remove();
        }
      });
    }

    var resetBtn = document.getElementById("jnsProgressReset");
    if (resetBtn) {
      resetBtn.addEventListener("click", function () {
        saveCompleted([]);
        renderProgress();
      });
    }

    renderProgress();
  }

  function initTabEnhancements() {
    var btns = document.querySelectorAll('[id^="tabBtn"]');
    if (!btns || btns.length < 2) return;

    function markVisited(btn) {
      if (btn) btn.classList.add("is-visited");
    }

    btns.forEach(function (btn) {
      if (btn.classList.contains("active")) {
        markVisited(btn);
      }
      btn.addEventListener("click", function () {
        markVisited(btn);
        var num = btn.id.replace("tabBtn", "");
        if (/^[1-9]$/.test(num)) {
          try {
            window.history.replaceState(null, "", "#tab" + num);
          } catch (e) {
            /* ignore */
          }
        }
      });
    });

    function applyTabHash() {
      var h = window.location.hash || "";
      var m = h.match(/^#tab([1-9])$/);
      if (m) {
        var n = parseInt(m[1], 10);
        var targetBtn = document.getElementById("tabBtn" + n);
        if (targetBtn && typeof window.switchTab === "function") {
          window.switchTab(n);
          markVisited(targetBtn);
        }
      } else if (h === "#mug") {
        markVisited(document.getElementById("tabBtn2"));
      }
    }

    window.addEventListener("hashchange", applyTabHash);
    applyTabHash();
  }

  function bootstrap() {
    var currentFile = getCurrentFile();
    var lessonIdx = findLessonIndex(currentFile);
    var isIndex = currentFile === "index.html";
    if (isIndex) {
      document.body.classList.add("jns-is-index");
    }

    var statusBtn = initTopbar(currentFile, lessonIdx);
    var markDone = initCompletionTracking(currentFile, lessonIdx, statusBtn);
    initSilentChoiceQuizzes(markDone);
    initChoiceGridHighlights();
    initPrevNextNav(lessonIdx);
    initTabEnhancements();
    if (isIndex) {
      initIndexProgress();
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", bootstrap);
  } else {
    bootstrap();
  }
})();
