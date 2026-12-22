(() => {
  const APPS_SCRIPT_URL =
    "https://script.google.com/macros/s/AKfycbzgJ5tqkQ1qPTBJQRpkl6WhotU1QP9d3R1LLU98O2ICY4uLTYBpdKMZNubof-MYhu_wHg/exec";
  const ADMIN_PIN = "1919";
  const STORAGE_KEY = "israel_aquarium_race_state_v1";
  const LOCAL_TEAMS_KEY = "israel_aquarium_race_teams_backup_v1";

  const HEBREW_NUMBER_WORDS = new Set([
    "אפס", "אחד", "אחת", "שניים", "שתיים", "שני", "שתי",
    "שלוש", "שלושה", "ארבע", "ארבעה", "חמש", "חמישה",
    "שש", "שישה", "שבע", "שבעה", "שמונה", "תשע", "תשעה",
    "עשר", "עשרה", "אחת עשרה", "אחד עשר", "שתים עשרה", "שנים עשר",
    "שלוש עשרה", "שלושה עשר", "ארבע עשרה", "ארבעה עשר",
    "חמש עשרה", "חמישה עשר", "שש עשרה", "שישה עשר",
    "שבע עשרה", "שבעה עשר", "שמונה עשרה", "שמונה עשר",
    "תשע עשרה", "תשעה עשר", "עשרים", "שלושים", "ארבעים", "חמישים"
  ]);

  let state = loadState();
  let ytPlayer = null;
  let ytApiReady = false;
  let pendingVideoId = null;
  let videoWatchInterval = null;
  let maxWatchedSeconds = 0;
  let taskCompletionFlags = [];
  let activeCountdownInterval = null;
  let celebrationFrameId = null;
  let uvAutoFrameId = null;
  let uvManualUntil = 0;
  let logoTapCount = 0;
  let logoTapTimer = null;

  const $ = (id) => document.getElementById(id);

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === "object") {
          return {
            team: String(parsed.team || ""),
            step: Number(parsed.step) || 0,
            startedAt: parsed.startedAt || "",
            finishedAt: parsed.finishedAt || ""
          };
        }
      }
    } catch (_) {}
    return { team: "", step: 0, startedAt: "", finishedAt: "" };
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (_) {}
  }

  function loadLocalTeams() {
    try {
      const raw = localStorage.getItem(LOCAL_TEAMS_KEY);
      if (raw) {
        const arr = JSON.parse(raw);
        if (Array.isArray(arr)) return arr;
      }
    } catch (_) {}
    return [];
  }

  function saveLocalTeams(teams) {
    try {
      localStorage.setItem(LOCAL_TEAMS_KEY, JSON.stringify(teams));
    } catch (_) {}
  }

  function upsertLocalTeam(entry) {
    const teams = loadLocalTeams();
    const key = String(entry.team).trim();
    const idx = teams.findIndex((t) => String(t.team).trim() === key);
    if (idx >= 0) {
      teams[idx] = { ...teams[idx], ...entry };
    } else {
      teams.push(entry);
    }
    saveLocalTeams(teams);
    return teams;
  }

  function sendProgressToSheet(extra = {}) {
    if (!state.team) return;
    const nowIso = new Date().toISOString();
    const payload = {
      team: String(state.team),
      step: state.step,
      startedAt: state.startedAt || nowIso,
      finishedAt: state.finishedAt || "",
      lastUpdate: nowIso,
      ...extra
    };

    upsertLocalTeam(payload);

    const params = new URLSearchParams();
    Object.entries(payload).forEach(([k, v]) => params.set(k, String(v ?? "")));

    try {
      fetch(`${APPS_SCRIPT_URL}?${params.toString()}`, {
        method: "GET",
        mode: "no-cors",
        cache: "no-store"
      }).catch(() => {});
    } catch (_) {}

    try {
      fetch(APPS_SCRIPT_URL, {
        method: "POST",
        mode: "no-cors",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify(payload)
      }).catch(() => {});
    } catch (_) {}
  }

  async function fetchLiveTeams() {
    const localFallback = loadLocalTeams();
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 5000);
      const res = await fetch(`${APPS_SCRIPT_URL}?action=list&_=${Date.now()}`, {
        method: "GET",
        cache: "no-store",
        signal: controller.signal
      });
      clearTimeout(timeoutId);
      if (res.ok) {
        const data = await res.json();
        if (data && Array.isArray(data.teams)) {
          const normalized = data.teams.map((t) => ({
            team: String(t.team ?? ""),
            step: Number(t.step ?? 0),
            finishedAt: String(t.finishedAt ?? ""),
            lastUpdate: String(t.lastUpdate ?? "")
          }));
          saveLocalTeams(normalized);
          return normalized;
        }
      }
    } catch (_) {}
    return localFallback;
  }

  async function clearAllTeamsRemoteAndLocal() {
    saveLocalTeams([]);
    try {
      fetch(`${APPS_SCRIPT_URL}?action=clear&_=${Date.now()}`, {
        method: "GET",
        mode: "no-cors",
        cache: "no-store"
      }).catch(() => {});
    } catch (_) {}
    try {
      fetch(APPS_SCRIPT_URL, {
        method: "POST",
        mode: "no-cors",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify({ action: "clear" })
      }).catch(() => {});
    } catch (_) {}
  }

  function createBubbles() {
    const layer = $("bubbles-layer");
    if (!layer) return;
    layer.innerHTML = "";
    for (let i = 0; i < 18; i++) {
      const b = document.createElement("span");
      b.className = "bubble";
      const size = 8 + Math.random() * 18;
      b.style.width = `${size}px`;
      b.style.height = `${size}px`;
      b.style.left = `${Math.random() * 100}%`;
      b.style.animationDuration = `${7 + Math.random() * 9}s`;
      b.style.animationDelay = `${Math.random() * 8}s`;
      layer.appendChild(b);
    }
  }

  function showScreen(screenId) {
    stopCelebration();
    stopUvAuto();
    document.querySelectorAll(".screen").forEach((el) => el.classList.remove("active"));
    const target = $(screenId);
    if (target) target.classList.add("active");

    const pill = $("progress-pill");
    if (state.team && screenId === "station-screen") {
      pill.style.display = "inline-flex";
      $("progress-team").textContent = state.team;
      $("progress-step").textContent = `תחנה ${Math.min(state.step, 9)}/9`;
    } else if (state.team && screenId === "finish-screen") {
      pill.style.display = "inline-flex";
      $("progress-team").textContent = state.team;
      $("progress-step").textContent = "סיום!";
    } else {
      pill.style.display = "none";
    }
  }

  function formatMMSS(sec) {
    const s = Math.max(0, Math.floor(sec));
    const mm = String(Math.floor(s / 60)).padStart(2, "0");
    const ss = String(s % 60).padStart(2, "0");
    return `${mm}:${ss}`;
  }

  function loadYouTubeApiIfNeeded() {
    if (window.YT && window.YT.Player) {
      ytApiReady = true;
      return;
    }
    if (!document.querySelector('script[src*="youtube.com/iframe_api"]')) {
      const tag = document.createElement("script");
      tag.src = "https://www.youtube.com/iframe_api";
      document.head.appendChild(tag);
    }
  }

  window.onYouTubeIframeAPIReady = () => {
    ytApiReady = true;
    if (pendingVideoId) {
      const id = pendingVideoId;
      pendingVideoId = null;
      mountYouTubePlayer(id);
    }
  };

  function clearVideoWatcher() {
    if (videoWatchInterval) {
      clearInterval(videoWatchInterval);
      videoWatchInterval = null;
    }
  }

  function mountYouTubePlayer(videoId) {
    clearVideoWatcher();
    maxWatchedSeconds = 0;
    $("video-time-text").textContent = "00:00";
    $("video-status-text").textContent = "לחצו על הסרטון להפעלה — המשימה תיפתח בסיום הצפייה";

    if (!ytApiReady || !(window.YT && window.YT.Player)) {
      pendingVideoId = videoId;
      loadYouTubeApiIfNeeded();
      return;
    }

    if (ytPlayer && typeof ytPlayer.destroy === "function") {
      try {
        ytPlayer.destroy();
      } catch (_) {}
      ytPlayer = null;
    }

    const wrap = document.querySelector(".video-frame-wrap");
    wrap.innerHTML = '<div id="yt-player-host"></div>';

    ytPlayer = new window.YT.Player("yt-player-host", {
      videoId,
      width: "100%",
      height: "100%",
      playerVars: {
        controls: 0,
        disablekb: 1,
        fs: 0,
        rel: 0,
        modestbranding: 1,
        playsinline: 1,
        origin: window.location.origin
      },
      events: {
        onStateChange: (event) => {
          if (event.data === window.YT.PlayerState.PLAYING) {
            $("video-status-text").textContent = "צופים בסרטון...";
            clearVideoWatcher();
            videoWatchInterval = setInterval(() => {
              if (!ytPlayer || typeof ytPlayer.getCurrentTime !== "function") return;
              const cur = ytPlayer.getCurrentTime() || 0;
              if (cur > maxWatchedSeconds + 2.5) {
                ytPlayer.seekTo(maxWatchedSeconds, true);
              } else if (cur > maxWatchedSeconds) {
                maxWatchedSeconds = cur;
              }
              $("video-time-text").textContent = formatMMSS(maxWatchedSeconds);
            }, 400);
          } else if (event.data === window.YT.PlayerState.ENDED) {
            clearVideoWatcher();
            onStationVideoEnded();
          }
        }
      }
    });
  }

  function onStationVideoEnded() {
    const station = getCurrentStation();
    if (!station) return;

    if (station.isFinalVideo) {
      completeRace();
      return;
    }

    $("video-status-text").textContent = "הסרטון הסתיים!";
    if (station.continueButtonText) {
      $("station-continue-label").textContent = station.continueButtonText;
      $("station-continue-wrap").style.display = "block";
    } else {
      revealStationInteractive();
    }
  }

  function getCurrentStation() {
    const list = window.AQUARIUM_STATIONS || [];
    return list.find((s) => s.id === state.step) || null;
  }

  function openStation(stepNum) {
    if (activeCountdownInterval) {
      clearInterval(activeCountdownInterval);
      activeCountdownInterval = null;
    }

    if (stepNum >= 10) {
      showFinishScreen();
      return;
    }

    state.step = stepNum;
    if (!state.startedAt) state.startedAt = new Date().toISOString();
    saveState();
    sendProgressToSheet();

    const station = getCurrentStation();
    if (!station) return;

    showScreen("station-screen");
    $("station-title").textContent = station.title;
    $("station-subtitle").textContent = `תחנה ${station.id} מתוך 9 · ${station.subtitle}`;
    $("station-continue-wrap").style.display = "none";
    $("station-interactive-area").style.display = "none";
    $("next-station-btn").style.display = "none";
    $("station-svg-stage").innerHTML = "";
    $("station-tasks-container").innerHTML = "";

    mountYouTubePlayer(station.videoId);
  }

  function revealStationInteractive() {
    const station = getCurrentStation();
    if (!station) return;
    $("station-continue-wrap").style.display = "none";
    $("station-interactive-area").style.display = "block";
    $("station-svg-stage").innerHTML = station.svg || "";

    const container = $("station-tasks-container");
    container.innerHTML = "";
    const tasks = station.tasks || [];
    taskCompletionFlags = tasks.map(() => false);

    tasks.forEach((task, idx) => {
      const box = document.createElement("div");
      box.className = "task-box";
      if (task.type === "choice") renderChoiceTask(box, task, idx);
      else if (task.type === "photo") renderPhotoTask(box, task, idx);
      else if (task.type === "video") renderVideoTask(box, task, idx);
      else if (task.type === "open") renderOpenTask(box, task, idx);
      else if (task.type === "timer_open") renderTimerOpenTask(box, task, idx);
      container.appendChild(box);
    });

    updateNextStationButton();
  }

  function markTaskDone(idx) {
    taskCompletionFlags[idx] = true;
    updateNextStationButton();
  }

  function updateNextStationButton() {
    const allDone =
      taskCompletionFlags.length > 0 && taskCompletionFlags.every((flag) => flag === true);
    $("next-station-btn").style.display = allDone ? "inline-flex" : "none";
  }

  function showFeedback(el, ok, msg) {
    el.className = `feedback ${ok ? "ok" : "err"}`;
    el.textContent = msg;
  }

  function renderChoiceTask(box, task, idx) {
    const label = document.createElement("p");
    label.className = "task-label";
    label.textContent = task.question;
    box.appendChild(label);

    const fb = document.createElement("div");
    fb.className = "feedback";

    task.options.forEach((optText, optIdx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "choice-btn";
      btn.textContent = optText;
      btn.addEventListener("click", () => {
        box.querySelectorAll(".choice-btn").forEach((b) => b.classList.remove("wrong"));
        if (optIdx === task.correctIndex) {
          btn.classList.add("correct");
          box.querySelectorAll(".choice-btn").forEach((b) => (b.disabled = true));
          showFeedback(fb, true, "תשובה נכונה! פנחס גאה בכם!");
          markTaskDone(idx);
        } else {
          btn.classList.add("wrong");
          showFeedback(fb, false, "לא בדיוק — נסו תשובה אחרת!");
        }
      });
      box.appendChild(btn);
    });

    box.appendChild(fb);
  }

  // אימות קשוח של תמונת אקווריום (דוחה חדרים/קירות/שולחנות מוארים)
  function validateAquariumImage(file) {
    return new Promise((resolve) => {
      const url = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => {
        try {
          const w = 160;
          const h = 120;
          const canvas = document.createElement("canvas");
          canvas.width = w;
          canvas.height = h;
          const ctx = canvas.getContext("2d");
          ctx.drawImage(img, 0, 0, w, h);
          const { data } = ctx.getImageData(0, 0, w, h);

          let sumLuma = 0;
          let sumLumaSq = 0;
          let marineCount = 0;
          let darkCount = 0;
          let brightNeutralCount = 0;
          const total = w * h;

          for (let i = 0; i < data.length; i += 4) {
            const r = data[i];
            const g = data[i + 1];
            const b = data[i + 2];
            const luma = 0.299 * r + 0.587 * g + 0.114 * b;
            sumLuma += luma;
            sumLumaSq += luma * luma;

            const maxC = Math.max(r, g, b);
            const minC = Math.min(r, g, b);
            const sat = maxC === 0 ? 0 : (maxC - minC) / maxC;

            if (luma < 115) darkCount++;
            if (luma > 165 && sat < 0.22) brightNeutralCount++;

            const isBlueCyan = b > r + 14 && (b > 55 || g > 55) && sat > 0.2;
            const isVividReef = sat > 0.48 && luma > 35 && luma < 200;
            if (isBlueCyan || isVividReef) marineCount++;
          }

          const avgLuma = sumLuma / total;
          const variance = Math.max(0, sumLumaSq / total - avgLuma * avgLuma);
          const stdLuma = Math.sqrt(variance);
          const marineRatio = marineCount / total;
          const darkRatio = darkCount / total;
          const brightNeutralRatio = brightNeutralCount / total;

          const ok =
            avgLuma <= 148 &&
            brightNeutralRatio <= 0.34 &&
            darkRatio >= 0.32 &&
            stdLuma >= 20 &&
            marineRatio >= 0.14;

          resolve({ ok, previewUrl: url });
        } catch (_) {
          resolve({ ok: false, previewUrl: url });
        }
      };
      img.onerror = () => resolve({ ok: false, previewUrl: url });
      img.src = url;
    });
  }

  function renderPhotoTask(box, task, idx) {
    const label = document.createElement("p");
    label.className = "task-label";
    label.textContent = task.prompt;
    box.appendChild(label);

    const input = document.createElement("input");
    input.type = "file";
    input.accept = "image/*";
    input.capture = "environment";
    input.style.display = "none";

    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "btn";
    btn.innerHTML =
      '<img class="pinhas-btn-icon" src="pinhas.png" alt="" /><span>צלמו ושלחו לפנחס</span>';
    btn.addEventListener("click", () => input.click());

    const preview = document.createElement("img");
    preview.className = "media-preview";

    const fb = document.createElement("div");
    fb.className = "feedback";

    input.addEventListener("change", async () => {
      const file = input.files && input.files[0];
      if (!file) return;
      showFeedback(fb, true, "פנחס בודק את הצילום...");
      const result = await validateAquariumImage(file);
      preview.src = result.previewUrl;
      preview.style.display = "block";
      if (result.ok) {
        showFeedback(fb, true, "תמונת אקווריום אושרה ונשלחה לפנחס!");
        markTaskDone(idx);
      } else {
        showFeedback(
          fb,
          false,
          "התמונה נראית מוארת מדי או לא מתוך תצוגת אקווריום. התקרבו לזכוכית וצלמו שוב!"
        );
      }
    });

    box.appendChild(input);
    box.appendChild(btn);
    box.appendChild(preview);
    box.appendChild(fb);
  }

  function renderVideoTask(box, task, idx) {
    const label = document.createElement("p");
    label.className = "task-label";
    label.textContent = task.prompt;
    box.appendChild(label);

    const input = document.createElement("input");
    input.type = "file";
    input.accept = "video/*";
    input.capture = "environment";
    input.style.display = "none";

    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "btn";
    btn.innerHTML =
      '<img class="pinhas-btn-icon" src="pinhas.png" alt="" /><span>צלמו / העלו סרטון (מינימום 20 שניות)</span>';
    btn.addEventListener("click", () => input.click());

    const fb = document.createElement("div");
    fb.className = "feedback";

    input.addEventListener("change", () => {
      const file = input.files && input.files[0];
      if (!file) return;
      const vid = document.createElement("video");
      vid.preload = "metadata";
      const objUrl = URL.createObjectURL(file);
      vid.onloadedmetadata = () => {
        const dur = Number(vid.duration) || 0;
        URL.revokeObjectURL(objUrl);
        if (dur >= task.minDuration) {
          showFeedback(
            fb,
            true,
            `מעולה! הסרטון (${Math.floor(dur)} שניות) אושר ונשלח לפנחס.`
          );
          markTaskDone(idx);
        } else {
          showFeedback(
            fb,
            false,
            `הסרטון קצר מדי (${Math.floor(dur)} שניות). חובה להעלות סרטון באורך של לפחות ${task.minDuration} שניות.`
          );
        }
      };
      vid.onerror = () => {
        URL.revokeObjectURL(objUrl);
        showFeedback(fb, false, "לא ניתן לקרוא את אורך הסרטון. נסו לצלם שוב.");
      };
      vid.src = objUrl;
    });

    box.appendChild(input);
    box.appendChild(btn);
    box.appendChild(fb);
  }

  function normalizeHebrew(str) {
    return String(str || "")
      .trim()
      .replace(/["'״׳.,!?]/g, "")
      .replace(/\s+/g, " ");
  }

  function checkOpenAnswer(raw, task) {
    const val = normalizeHebrew(raw);
    if (!val) return false;
    if (task.mode === "includes") {
      return val.includes(task.keyword);
    }
    if (task.mode === "number_or_word") {
      if (/\d+/.test(val)) return true;
      if (HEBREW_NUMBER_WORDS.has(val)) return true;
      for (const word of HEBREW_NUMBER_WORDS) {
        if (val.includes(word)) return true;
      }
      return false;
    }
    const accepted = (task.accepted || []).map(normalizeHebrew);
    return accepted.includes(val);
  }

  function attachOpenQuestionUI(parent, task, idx) {
    const label = document.createElement("p");
    label.className = "task-label";
    label.textContent = task.question;
    parent.appendChild(label);

    const input = document.createElement("input");
    input.type = "text";
    input.className = "input-field";
    input.placeholder = "הקלידו את התשובה...";

    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "btn";
    btn.innerHTML =
      '<img class="pinhas-btn-icon" src="pinhas.png" alt="" /><span>שליחה לפנחס</span>';

    const fb = document.createElement("div");
    fb.className = "feedback";

    btn.addEventListener("click", () => {
      if (checkOpenAnswer(input.value, task)) {
        input.disabled = true;
        btn.disabled = true;
        showFeedback(fb, true, "כל הכבוד! תשובה נכונה!");
        markTaskDone(idx);
      } else {
        showFeedback(fb, false, task.wrongMessage || "נסו שוב!");
      }
    });

    parent.appendChild(input);
    parent.appendChild(btn);
    parent.appendChild(fb);
  }

  function renderOpenTask(box, task, idx) {
    attachOpenQuestionUI(box, task, idx);
  }

  function renderTimerOpenTask(box, task, idx) {
    let remaining = task.seconds;
    const timerEl = document.createElement("div");
    timerEl.className = "timer-display";
    timerEl.textContent = formatMMSS(remaining);
    box.appendChild(timerEl);

    const questionWrap = document.createElement("div");
    questionWrap.style.display = "none";
    attachOpenQuestionUI(questionWrap, task, idx);
    box.appendChild(questionWrap);

    activeCountdownInterval = setInterval(() => {
      remaining -= 1;
      timerEl.textContent = formatMMSS(remaining);
      if (remaining <= 0) {
        clearInterval(activeCountdownInterval);
        activeCountdownInterval = null;
        timerEl.textContent = "00:00";
        questionWrap.style.display = "block";
      }
    }, 1000);
  }

  async function completeRace() {
    state.step = 10;
    if (!state.finishedAt) {
      state.finishedAt = new Date().toISOString();
    }
    saveState();
    sendProgressToSheet({ step: 10, finishedAt: state.finishedAt });
    await showFinishScreen();
  }

  async function showFinishScreen() {
    showScreen("finish-screen");
    const teams = await fetchLiveTeams();
    const finishers = teams
      .filter((t) => Number(t.step) >= 10 || Boolean(t.finishedAt))
      .sort((a, b) => {
        const ta = Date.parse(a.finishedAt || a.lastUpdate || "") || Number.MAX_SAFE_INTEGER;
        const tb = Date.parse(b.finishedAt || b.lastUpdate || "") || Number.MAX_SAFE_INTEGER;
        return ta - tb;
      });

    let rank = finishers.findIndex(
      (t) => String(t.team).trim() === String(state.team).trim()
    );
    rank = rank >= 0 ? rank + 1 : Math.max(1, finishers.length);
    $("finish-rank-text").textContent = `סיימתם במקום ה-${rank}!`;

    mountUvCoralScene();
    startCelebration();
  }

  function mountUvCoralScene() {
    const stage = $("uv-coral-stage");
    stage.innerHTML = window.UV_CORAL_SVG || "";
    const svg = $("uv-scene-svg");
    const clipCircle = $("uv-clip-circle");
    const beamCircle = $("uv-beam-circle");
    if (!svg || !clipCircle || !beamCircle) return;

    const setPos = (x, y) => {
      const clampedX = Math.max(20, Math.min(340, x));
      const clampedY = Math.max(40, Math.min(155, y));
      clipCircle.setAttribute("cx", clampedX);
      clipCircle.setAttribute("cy", clampedY);
      beamCircle.setAttribute("cx", clampedX);
      beamCircle.setAttribute("cy", clampedY);
    };

    const handlePointer = (e) => {
      const rect = svg.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width) * 360;
      const y = ((e.clientY - rect.top) / rect.height) * 175;
      uvManualUntil = Date.now() + 2500;
      setPos(x, y);
    };

    svg.addEventListener("pointermove", handlePointer);
    svg.addEventListener("pointerdown", handlePointer);

    const startTime = performance.now();
    const animateUv = (now) => {
      if (Date.now() > uvManualUntil) {
        const t = (now - startTime) * 0.0011;
        const x = 180 + Math.sin(t) * 128;
        const y = 114 + Math.cos(t * 2) * 14;
        setPos(x, y);
      }
      uvAutoFrameId = requestAnimationFrame(animateUv);
    };
    uvAutoFrameId = requestAnimationFrame(animateUv);
  }

  function stopUvAuto() {
    if (uvAutoFrameId) {
      cancelAnimationFrame(uvAutoFrameId);
      uvAutoFrameId = null;
    }
  }

  function startCelebration() {
    const canvas = $("celebration-canvas");
    if (!canvas) return;
    canvas.style.display = "block";
    const ctx = canvas.getContext("2d");
    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();

    const particles = [];
    const falling = [];
    const colors = ["#22e4ff", "#ff5ca8", "#4ade80", "#ffd166", "#c084fc"];

    for (let i = 0; i < 34; i++) {
      falling.push({
        x: Math.random() * canvas.width,
        y: Math.random() * -canvas.height,
        speed: 1.4 + Math.random() * 2.2,
        symbol: i % 3 === 0 ? "👑" : "🍬",
        size: 16 + Math.random() * 10
      });
    }

    const spawnFirework = () => {
      const cx = canvas.width * (0.15 + Math.random() * 0.7);
      const cy = canvas.height * (0.12 + Math.random() * 0.42);
      const color = colors[Math.floor(Math.random() * colors.length)];
      for (let i = 0; i < 26; i++) {
        const angle = (Math.PI * 2 * i) / 26;
        const spd = 1.6 + Math.random() * 3.4;
        particles.push({
          x: cx,
          y: cy,
          vx: Math.cos(angle) * spd,
          vy: Math.sin(angle) * spd,
          alpha: 1,
          color
        });
      }
    };

    let tick = 0;
    const loop = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      if (tick % 38 === 0) spawnFirework();
      tick++;

      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.04;
        p.alpha -= 0.016;
        if (p.alpha <= 0) {
          particles.splice(i, 1);
          continue;
        }
        ctx.globalAlpha = p.alpha;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 2.8, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.globalAlpha = 1;
      for (const f of falling) {
        f.y += f.speed;
        if (f.y > canvas.height + 30) {
          f.y = -24;
          f.x = Math.random() * canvas.width;
        }
        ctx.font = `${f.size}px sans-serif`;
        ctx.fillText(f.symbol, f.x, f.y);
      }

      celebrationFrameId = requestAnimationFrame(loop);
    };
    celebrationFrameId = requestAnimationFrame(loop);
  }

  function stopCelebration() {
    if (celebrationFrameId) {
      cancelAnimationFrame(celebrationFrameId);
      celebrationFrameId = null;
    }
    const canvas = $("celebration-canvas");
    if (canvas) canvas.style.display = "none";
  }

  async function renderAdminTeamsTable() {
    const tbody = $("admin-teams-tbody");
    tbody.innerHTML = '<tr><td colspan="3">טוען נתונים...</td></tr>';
    const teams = await fetchLiveTeams();
    if (!teams.length) {
      tbody.innerHTML = '<tr><td colspan="3">אין קבוצות ברשימה</td></tr>';
      return;
    }
    tbody.innerHTML = "";
    teams.forEach((t) => {
      const tr = document.createElement("tr");
      const done = Number(t.step) >= 10 || Boolean(t.finishedAt);
      const tdName = document.createElement("td");
      tdName.textContent = String(t.team ?? "");
      const tdStep = document.createElement("td");
      tdStep.textContent = done ? "10" : String(t.step ?? 0);
      const tdStatus = document.createElement("td");
      tdStatus.textContent = done ? "סיים" : "במסלול";
      tr.appendChild(tdName);
      tr.appendChild(tdStep);
      tr.appendChild(tdStatus);
      tbody.appendChild(tr);
    });
  }

  function initAdminControls() {
    const grid = $("admin-stations-grid");
    grid.innerHTML = "";
    for (let i = 1; i <= 9; i++) {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "btn btn-sm btn-secondary";
      b.textContent = `תחנה ${i}`;
      b.addEventListener("click", () => {
        if (!state.team) {
          state.team = "צוות מנהל";
          state.startedAt = new Date().toISOString();
        }
        $("admin-panel-modal").classList.remove("open");
        openStation(i);
      });
      grid.appendChild(b);
    }

    $("brand-logo").addEventListener("click", () => {
      logoTapCount += 1;
      clearTimeout(logoTapTimer);
      logoTapTimer = setTimeout(() => {
        logoTapCount = 0;
      }, 1500);
      if (logoTapCount >= 5) {
        logoTapCount = 0;
        $("admin-pin-input").value = "";
        $("admin-pin-error").style.display = "none";
        $("admin-pin-modal").classList.add("open");
        $("admin-pin-input").focus();
      }
    });

    $("admin-pin-form").addEventListener("submit", (e) => {
      e.preventDefault();
      const entered = $("admin-pin-input").value.trim();
      $("admin-pin-input").value = "";
      if (entered === ADMIN_PIN) {
        $("admin-pin-modal").classList.remove("open");
        $("admin-panel-modal").classList.add("open");
        renderAdminTeamsTable();
      } else {
        $("admin-pin-error").style.display = "block";
      }
    });

    $("admin-pin-close").addEventListener("click", () => {
      $("admin-pin-input").value = "";
      $("admin-pin-modal").classList.remove("open");
    });

    $("admin-panel-close").addEventListener("click", () => {
      $("admin-panel-modal").classList.remove("open");
    });

    $("admin-unlock-current-btn").addEventListener("click", () => {
      clearVideoWatcher();
      if (activeCountdownInterval) {
        clearInterval(activeCountdownInterval);
        activeCountdownInterval = null;
      }
      $("admin-panel-modal").classList.remove("open");
      if (state.step === 9) {
        completeRace();
        return;
      }
      if (state.step < 1) {
        state.team = state.team || "צוות מנהל";
        openStation(1);
      }
      revealStationInteractive();
      document.querySelectorAll(".timer-display").forEach((el) => (el.textContent = "00:00"));
      document.querySelectorAll("#station-tasks-container .task-box > div").forEach((d) => {
        d.style.display = "block";
      });
      $("next-station-btn").style.display = "inline-flex";
    });

    $("admin-jump-finish-btn").addEventListener("click", () => {
      $("admin-panel-modal").classList.remove("open");
      if (!state.team) state.team = "צוות מנהל";
      completeRace();
    });

    $("admin-refresh-teams-btn").addEventListener("click", renderAdminTeamsTable);

    $("admin-clear-table-btn").addEventListener("click", () => {
      $("admin-clear-confirm-modal").classList.add("open");
    });

    $("admin-clear-no").addEventListener("click", () => {
      $("admin-clear-confirm-modal").classList.remove("open");
    });

    $("admin-clear-yes").addEventListener("click", async () => {
      $("admin-clear-confirm-modal").classList.remove("open");
      await clearAllTeamsRemoteAndLocal();
      await renderAdminTeamsTable();
    });
  }

  function initEvents() {
    $("start-form").addEventListener("submit", (e) => {
      e.preventDefault();
      const name = $("team-name-input").value.trim();
      if (!name) return;
      state = {
        team: name,
        step: 1,
        startedAt: new Date().toISOString(),
        finishedAt: ""
      };
      saveState();
      openStation(1);
    });

    $("station-continue-btn").addEventListener("click", revealStationInteractive);

    $("next-station-btn").addEventListener("click", () => {
      const next = state.step + 1;
      if (next > 9) {
        completeRace();
      } else {
        openStation(next);
      }
    });

    $("reset-trigger-btn").addEventListener("click", () => {
      $("reset-modal").classList.add("open");
    });

    $("reset-confirm-no").addEventListener("click", () => {
      $("reset-modal").classList.remove("open");
    });

    $("reset-confirm-yes").addEventListener("click", () => {
      localStorage.clear();
      state = { team: "", step: 0, startedAt: "", finishedAt: "" };
      clearVideoWatcher();
      if (activeCountdownInterval) {
        clearInterval(activeCountdownInterval);
        activeCountdownInterval = null;
      }
      $("reset-modal").classList.remove("open");
      $("team-name-input").value = "";
      showScreen("welcome-screen");
    });
  }

  function boot() {
    createBubbles();
    loadYouTubeApiIfNeeded();
    initEvents();
    initAdminControls();

    if (state.team && state.step >= 10) {
      showFinishScreen();
    } else if (state.team && state.step >= 1) {
      openStation(state.step);
    } else {
      showScreen("welcome-screen");
    }
  }

  document.addEventListener("DOMContentLoaded", boot);
})();
