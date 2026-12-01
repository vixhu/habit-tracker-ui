/* eslint-disable */
// @ts-nocheck
export function bootHeytickLanding(navigate: (href: string) => void) {
  const stops: Array<() => void> = [];
  const proto = EventTarget.prototype;
  const origAdd = proto.addEventListener;
  proto.addEventListener = function (type, fn, opts) {
    origAdd.call(this, type, fn, opts);
    stops.push(() => this.removeEventListener(type, fn, opts));
  };
  const origInterval = window.setInterval.bind(window);
  const intervals: number[] = [];
  function setInterval(fn, ms) {
    const id = origInterval(fn, ms);
    intervals.push(id);
    return id;
  }
  let revealObserver = null;
  let lofiAudio = null;
  let rainAudio = null;

  function confetti(opts = {}) {
    const count = opts.particleCount || 40;
    const canvas = document.createElement("canvas");
    canvas.style.cssText = "position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:80";
    document.body.appendChild(canvas);
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const w = (canvas.width = window.innerWidth);
    const h = (canvas.height = window.innerHeight);
    const origin = opts.origin || { x: 0.5, y: 0.6 };
    const colors = ["#fde047", "#f472b6", "#60a5fa", "#4ade80", "#fb7185", "#1c1917"];
    const parts = Array.from({ length: count }, () => ({
      x: origin.x * w,
      y: origin.y * h,
      vx: (Math.random() - 0.5) * (opts.spread || 60) * 0.16,
      vy: -Math.random() * 6 - 2,
      g: 0.12,
      s: 3 + Math.random() * 4,
      c: colors[Math.floor(Math.random() * colors.length)],
      a: 1,
    }));
    let frame = 0;
    const tick = () => {
      ctx.clearRect(0, 0, w, h);
      parts.forEach((p) => {
        p.vy += p.g;
        p.x += p.vx;
        p.y += p.vy;
        p.a -= 0.014;
        ctx.globalAlpha = Math.max(p.a, 0);
        ctx.fillStyle = p.c;
        ctx.fillRect(p.x, p.y, p.s, p.s * 0.65);
      });
      frame += 1;
      if (frame < 64) requestAnimationFrame(tick);
      else canvas.remove();
    };
    tick();
  }

  try {

    // Initialize Lucide icons
// =========================================
    // 1. LIVE CLOCK & MOBILE MENU
    // =========================================
    function updateClock() {
      const now = new Date();
      const str = now.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
      const navEl = document.getElementById('navClock');
      const footEl = document.getElementById('footerClock');
      if (navEl) navEl.textContent = str;
      if (footEl) footEl.textContent = str;
    }
    updateClock();
    setInterval(updateClock, 30000);

    const heroTitle = document.querySelector("main h1");
    heroTitle?.classList.add("hero-enter");
    heroTitle?.nextElementSibling?.classList.add("hero-enter", "hero-d2");
    heroTitle?.parentElement?.querySelector(".mt-7")?.classList.add("hero-enter", "hero-d3");
    document.querySelector("main .os-window")?.classList.add("window-enter");

    const mobileMenuBtn = document.getElementById('mobileMenuBtn');
    const mobileMenu = document.getElementById('mobileMenu');
    mobileMenuBtn.addEventListener('click', () => {
      mobileMenu.classList.toggle('hidden');
    });
    document.querySelectorAll('.mobile-nav-link').forEach((link) => {
      link.addEventListener('click', () => mobileMenu.classList.add('hidden'));
    });

    // =========================================
    // 2. TOAST NOTIFICATION SYSTEM
    // =========================================
    function showToast(title, body, emoji = '(^ ω ^)') {
      const container = document.getElementById('toastContainer');
      const toast = document.createElement('div');
      toast.className = 'toast-enter pointer-events-auto bg-white border-2 border-stone-900 rounded-2xl shadow-[4px_4px_0px_#1c1917] p-3.5 flex items-start gap-3';
      toast.innerHTML = `
        <div class="px-2 py-1 rounded-lg bg-yellow-300 border border-stone-900 font-mono-retro text-xs font-bold shrink-0">${emoji}</div>
        <div class="min-w-0 flex-1">
          <div class="text-xs font-bold text-stone-900">${title}</div>
          <div class="text-xs text-stone-600 mt-0.5 leading-snug">${body}</div>
        </div>
      `;
      container.appendChild(toast);
      setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transform = 'translateY(8px)';
        toast.style.transition = 'all 0.2s ease';
        setTimeout(() => toast.remove(), 220);
      }, 3600);
    }

    // =========================================
    // 3. MINI IPOD — ONLINE TRACKS
    // =========================================
    const filePath = (name) => 'https://commons.wikimedia.org/wiki/Special:FilePath/' + name;
    const ipodTracks = [
      { label: 'iPod · lofi.mp3', src: filePath('Purrple_Cat_-_Beach_Bonfire.ogg') },
      { label: 'iPod · rain-beats.mp3', src: filePath('Purrple_Cat_-_Bubbles.ogg'), rain: filePath('Garden_rainfall.ogg') },
      { label: 'iPod · study-tape.mp3', src: filePath('Moby_-_LA3.mp3') }
    ];
    let currentTrackIdx = 0;
    let isPlayingMusic = false;
    lofiAudio = new Audio();
    lofiAudio.id = 'lofiAudio';
    lofiAudio.preload = 'none';
    lofiAudio.loop = true;
    lofiAudio.volume = 0.8;
    rainAudio = new Audio();
    rainAudio.preload = 'none';
    rainAudio.loop = true;
    rainAudio.volume = 0.35;
    document.body.appendChild(lofiAudio);

    function markIpodPlaying(on) {
      const dot = document.getElementById('ipodDot');
      const label = document.getElementById('ipodTrackLabel');
      const mobileState = document.getElementById('mobileIpodState');
      const track = ipodTracks[currentTrackIdx];
      if (!dot || !label || !mobileState) return;
      if (on) {
        dot.classList.remove('bg-stone-400');
        dot.classList.add('bg-emerald-500', 'animate-pulse');
        label.textContent = track.label + ' ♪';
        mobileState.textContent = 'playing ♪';
      } else {
        dot.classList.add('bg-stone-400');
        dot.classList.remove('bg-emerald-500', 'animate-pulse');
        label.textContent = track.label;
        mobileState.textContent = 'off';
      }
    }

    function stopLofiAudio() {
      lofiAudio.pause();
      rainAudio.pause();
      lofiAudio.removeAttribute('src');
      rainAudio.removeAttribute('src');
      lofiAudio.load();
      rainAudio.load();
    }

    async function toggleLofiMusic() {
      if (!isPlayingMusic) {
        const track = ipodTracks[currentTrackIdx];
        lofiAudio.src = track.src;
        if (track.rain) rainAudio.src = track.rain;
        try {
          const starts = [lofiAudio.play()];
          if (track.rain) starts.push(rainAudio.play());
          await Promise.all(starts);
          isPlayingMusic = true;
          markIpodPlaying(true);
          showToast('iPod Touch', `now playing ${track.label}`, '🎵');
        } catch (err) {
          stopLofiAudio();
          isPlayingMusic = false;
          markIpodPlaying(false);
          showToast('iPod Touch', 'track did not start — tap again', '🎵');
        }
      } else {
        stopLofiAudio();
        isPlayingMusic = false;
        currentTrackIdx = (currentTrackIdx + 1) % ipodTracks.length;
        markIpodPlaying(false);
        showToast('iPod Touch', 'paused focus beat', '⏸');
      }
    }

    document.getElementById('ipodToggleBtn')?.addEventListener('click', toggleLofiMusic);
    document.getElementById('mobileIpodBtn')?.addEventListener('click', toggleLofiMusic);
    document.getElementById('footerMusicBtn').addEventListener('click', toggleLofiMusic);
    document.getElementById('footerDockIpod').addEventListener('click', toggleLofiMusic);

    // =========================================
    // 4. INTERACTIVE KAOMOJI STICKERS & BEACHBALL
    // =========================================
    const kaomojiFaces = [
      ['^ ω ^', '(ﾉ◕ヮ◕)ﾉ*:･ﾟ✧', '(づ｡◕‿‿◕｡)づ', '✨^ω^✨'],
      ['{ ^-^ }', '( •̀ ω •́ )✧', '٩(ˊᗜˋ*)و', '{ >_< }'],
      ['¯\\_(ツ)_/¯', '(¬_¬)', '(☞ﾟヮﾟ)☞', 'ʕ•ᴥ•ʔ']
    ];
    const stickerState = [0, 0, 0];

    document.querySelectorAll('.kaomoji-sticker').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (btn.dataset.justDragged === 'true') {
          btn.dataset.justDragged = 'false';
          return;
        }
        const idx = Number(btn.dataset.index);
        stickerState[idx] = (stickerState[idx] + 1) % kaomojiFaces[idx].length;
        btn.textContent = kaomojiFaces[idx][stickerState[idx]];
        btn.classList.remove('wiggle-hit');
        void btn.offsetWidth;
        btn.classList.add('wiggle-hit');
        setTimeout(() => btn.classList.remove('wiggle-hit'), 460);
      });
    });

    const randomMicroHabits = [
      'drink 1 full glass of water right now',
      'stretch your shoulders for 45 seconds',
      'read 3 pages of a real book',
      'write down 1 thing you are proud of today',
      'step outside for 2 minutes of sunlight'
    ];
    document.getElementById('beachballBtn').addEventListener('click', () => {
      const pick = randomMicroHabits[Math.floor(Math.random() * randomMicroHabits.length)];
      showToast('random micro-habit', pick, '🏖️');
    });

    // =========================================
    // 5. HERO INTERACTIVE HABIT TRACKER SANDBOX
    // =========================================
    const heroScenes = {
      morning: {
        file: 'morning-stack.mov — live preview',
        heading: 'morning stack',
        subtext: 'click any habit to check it off & watch your buddy react',
        habits: [
          { id: 'm1', label: 'drink a big glass of water', tag: '2 min', done: true },
          { id: 'm2', label: 'no phone for first 20 mins', tag: 'focus', done: false },
          { id: 'm3', label: '10 mins sunlight + stretch', tag: 'energy', done: false },
          { id: 'm4', label: 'write top 1 priority today', tag: 'clarity', done: false }
        ]
      },
      gym: {
        file: 'gym-arc.mov — live preview',
        heading: 'gym arc',
        subtext: 'small reps stacked every single week',
        habits: [
          { id: 'g1', label: 'pack gym bag the night before', tag: 'prep', done: true },
          { id: 'g2', label: '45 min lift or run', tag: 'strength', done: true },
          { id: 'g3', label: 'hit daily protein goal', tag: 'fuel', done: false },
          { id: 'g4', label: '8,000+ steps walk', tag: 'cardio', done: false }
        ]
      },
      focus: {
        file: 'deep-work.mov — live preview',
        heading: 'deep work block',
        subtext: 'protect 90 minutes before checking slack or mail',
        habits: [
          { id: 'f1', label: 'close 27 browser tabs', tag: 'zen', done: true },
          { id: 'f2', label: '50 min uninterrupted build sprint', tag: 'ship', done: false },
          { id: 'f3', label: 'put phone in another room', tag: 'focus', done: false },
          { id: 'f4', label: 'log 1 tiny win in notes', tag: 'reflect', done: false }
        ]
      },
      winddown: {
        file: 'sleep-mode.mov — live preview',
        heading: 'sleep mode',
        subtext: 'set tomorrow-you up for an easy win',
        habits: [
          { id: 'w1', label: 'dim screens at 10:00 pm', tag: 'rest', done: false },
          { id: 'w2', label: 'read 15 pages of fiction', tag: 'unwind', done: false },
          { id: 'w3', label: 'tidy desk in 2 minutes', tag: 'reset', done: true },
          { id: 'w4', label: 'in bed before 11:00 pm', tag: 'sleep', done: false }
        ]
      }
    };

    let activeSceneKey = 'morning';
    let baseStreak = 12;
    let lastShownStreak = null;

    const buddyLines = [
      { face: '^ω^', pill: '(^ ω ^) nice start!', text: "tick off a tiny win! i'll keep your streak warm." },
      { face: '•ᴗ•', pill: '( •ᴗ• ) warming up', text: 'boom! that first check-in is always the hardest part.' },
      { face: '✧ω✧', pill: '(✧ω✧) on a roll!', text: 'look at you go. momentum is officially unlocked.' },
      { face: '≧◡≦', pill: '(≧◡≦) almost there!', text: 'one more habit left to lock in a perfect day!' },
      { face: '★‿★', pill: '(★‿★) 100% cleared!', text: 'flawless day!! streak +1. go treat yourself to something nice.' }
    ];

    function renderHeroScene(popId) {
      const scene = heroScenes[activeSceneKey];
      document.getElementById('windowSceneTitle').textContent = scene.file;
      document.getElementById('sceneHeading').textContent = scene.heading;
      document.getElementById('sceneSubtext').textContent = scene.subtext;

      const listEl = document.getElementById('heroHabitList');
      listEl.innerHTML = '';

      const total = scene.habits.length;
      const doneCount = scene.habits.filter((h) => h.done).length;
      const pct = total > 0 ? Math.round((doneCount / total) * 100) : 0;

      document.getElementById('sceneProgressBadge').textContent = `${doneCount} / ${total} done`;
      const progressBar = document.getElementById('sceneProgressBar');
      progressBar.style.width = `${pct}%`;
      progressBar.classList.remove('bar-sheen');
      void progressBar.offsetWidth;
      progressBar.classList.add('bar-sheen');

      // Update buddy mood
      let moodIdx = 0;
      if (doneCount === total && total > 0) moodIdx = 4;
      else if (pct >= 70) moodIdx = 3;
      else if (pct >= 45) moodIdx = 2;
      else if (doneCount > 0) moodIdx = 1;

      const mood = buddyLines[moodIdx];
      const avatarBox = document.getElementById('buddyAvatarBox');
      avatarBox.textContent = mood.face;
      avatarBox.classList.remove('buddy-pop');
      void avatarBox.offsetWidth;
      avatarBox.classList.add('buddy-pop');
      document.getElementById('buddyMoodPill').textContent = mood.pill;
      document.getElementById('buddySpeech').textContent = mood.text;

      const displayStreak = doneCount === total && total > 0 ? baseStreak + 1 : baseStreak;
      const streakEl = document.getElementById('heroStreakNum');
      streakEl.textContent = String(displayStreak);
      if (lastShownStreak !== null && lastShownStreak !== displayStreak) {
        streakEl.classList.remove('count-pop');
        void streakEl.offsetWidth;
        streakEl.classList.add('count-pop');
      }
      lastShownStreak = displayStreak;
      const navStreak = document.getElementById('navStreakCount');
      if (navStreak) navStreak.textContent = `${displayStreak}d streak`;

      scene.habits.forEach((habit, hIdx) => {
        const li = document.createElement('li');
        li.style.animationDelay = `${hIdx * 38}ms`;
        li.className = `row-enter flex items-center justify-between gap-3 p-3 rounded-xl border-2 transition-all cursor-pointer select-none ${
          habit.done
            ? 'bg-emerald-50 border-stone-900 shadow-[2px_2px_0px_#1c1917]'
            : 'bg-white border-stone-200 hover:border-stone-900'
        }`;
        li.innerHTML = `
          <div class="flex items-center gap-3 min-w-0">
            <span class="w-6 h-6 rounded-lg border-2 border-stone-900 flex items-center justify-center shrink-0 transition-colors ${
              habit.done ? 'bg-emerald-400 text-stone-900' : 'bg-white text-transparent'
            } ${habit.id === popId && habit.done ? 'check-pop' : ''}">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
            </span>
            <span class="text-sm font-semibold truncate ${habit.done ? 'line-through text-stone-500' : 'text-stone-900'}">${habit.label}</span>
          </div>
          <span class="text-[11px] font-mono-retro px-2 py-0.5 rounded-md border shrink-0 ${
            habit.done ? 'bg-emerald-200 border-emerald-400 text-emerald-900' : 'bg-stone-100 border-stone-200 text-stone-500'
          }">${habit.tag}</span>
        `;
        li.addEventListener('click', () => {
          habit.done = !habit.done;
          const nowAllDone = scene.habits.every((h) => h.done);
          renderHeroScene(habit.id);
          if (nowAllDone && typeof confetti === 'function') {
            confetti({ particleCount: 55, spread: 60, origin: { y: 0.65 } });
            showToast('perfect day!', `you cleared all ${scene.habits.length} habits in ${scene.heading}!`, '★‿★');
          }
        });
        listEl.appendChild(li);
      });

      // Highlight active chip
      document.querySelectorAll('.scene-chip').forEach((chip) => {
        const isCurrent = chip.dataset.scene === activeSceneKey;
        chip.className = isCurrent
          ? 'scene-chip shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-xl border-2 border-stone-900 bg-yellow-300 shadow-[2px_2px_0px_#1c1917] text-xs font-mono-retro font-semibold text-stone-900 transition-all'
          : 'scene-chip shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-xl border-2 border-stone-300 bg-white hover:border-stone-900 text-xs font-mono-retro font-medium text-stone-700 transition-all';
      });
    }

    document.querySelectorAll('.scene-chip').forEach((chip) => {
      chip.addEventListener('click', () => {
        activeSceneKey = chip.dataset.scene;
        renderHeroScene();
      });
    });

    document.querySelectorAll('[data-scene-jump]').forEach((el) => {
      el.addEventListener('click', () => {
        activeSceneKey = el.dataset.sceneJump;
        renderHeroScene();
        document.getElementById('hero-sandbox').scrollIntoView({ behavior: 'smooth', block: 'center' });
      });
    });

    document.getElementById('addHeroHabitForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const input = document.getElementById('newHeroHabitInput');
      const val = input.value.trim();
      if (!val) return;
      heroScenes[activeSceneKey].habits.push({
        id: 'custom_' + Date.now(),
        label: val.toLowerCase(),
        tag: 'custom',
        done: false
      });
      input.value = '';
      renderHeroScene();
      showToast('habit added', `"${val.toLowerCase()}" is on your board`, '^ω^');
    });

    document.getElementById('completeAllDemoBtn').addEventListener('click', () => {
      const scene = heroScenes[activeSceneKey];
      scene.habits.forEach((h) => { h.done = true; });
      renderHeroScene();
      if (typeof confetti === 'function') {
        confetti({ particleCount: 65, spread: 70, origin: { y: 0.65 } });
      }
      showToast('streak extended!', 'all habits checked off for today!', '🔥');
    });

    renderHeroScene();

    // =========================================
    // 6. FEATURE 1: INTERACTIVE 7-DAY GRID
    // =========================================
    const weeklyHabits = [
      { name: '💧 hydrate 2L', days: [1, 1, 1, 1, 1, 0, 1] },
      { name: '📚 read 20 mins', days: [1, 1, 0, 1, 1, 1, 1] },
      { name: '🏃 move 30 mins', days: [1, 0, 1, 1, 1, 1, 0] },
      { name: '🧘 5 min breath', days: [1, 1, 1, 1, 0, 1, 1] }
    ];

    function renderWeeklyGrid() {
      const tbody = document.getElementById('weeklyGridBody');
      tbody.innerHTML = '';
      let totalCells = 0;
      let doneCells = 0;

      weeklyHabits.forEach((row, rIdx) => {
        const tr = document.createElement('tr');
        let cellsHtml = `<td class="py-2.5 pr-3 font-semibold text-stone-800 whitespace-nowrap">${row.name}</td>`;
        row.days.forEach((val, dIdx) => {
          totalCells++;
          if (val) doneCells++;
          cellsHtml += `
            <td class="py-2.5 text-center">
              <button type="button" data-row="${rIdx}" data-day="${dIdx}" class="week-cell w-7 h-7 rounded-lg border-2 transition-transform active:scale-90 inline-flex items-center justify-center ${
                val
                  ? 'bg-yellow-300 border-stone-900 shadow-[2px_2px_0px_#1c1917] text-stone-900 font-bold'
                  : 'bg-stone-50 border-stone-200 hover:border-stone-500 text-transparent'
              }">✓</button>
            </td>
          `;
        });
        tr.innerHTML = cellsHtml;
        tbody.appendChild(tr);
      });

      const pct = Math.round((doneCells / totalCells) * 100);
      document.getElementById('weeklyScoreBadge').textContent = `${pct}% this week`;

      tbody.querySelectorAll('.week-cell').forEach((btn) => {
        btn.addEventListener('click', () => {
          const r = Number(btn.dataset.row);
          const d = Number(btn.dataset.day);
          weeklyHabits[r].days[d] = weeklyHabits[r].days[d] ? 0 : 1;
          renderWeeklyGrid();
        });
      });
    }
    renderWeeklyGrid();

    // =========================================
    // 7. FEATURE 2: INTERACTIVE PIXEL HEATMAP
    // =========================================
    const heatmapData = {
      all: [3,2,3,1,3,3,2,0,2,3,3,3, 2,3,3,2,1,3,3,2,3,3,1,2, 3,3,1,2,3,3,3,2,0,2,3,3, 2,3,3,3,2,1,3,3,3,2,3,3, 1,2,3,3,3,2,3,3,1,2,3,3, 3,2,3,3,2,3,3,1,2,3,3,3, 2,3,3,2,3,3,3,2,3,3,3,3],
      read: [2,2,0,2,2,3,2,0,2,2,3,2, 2,3,2,0,2,2,3,2,2,3,0,2, 2,2,2,0,3,2,2,2,0,2,2,3, 2,2,3,2,0,2,2,3,2,2,3,2, 0,2,2,3,2,2,3,2,0,2,2,3, 2,2,3,2,2,3,2,0,2,2,3,2, 2,3,2,2,3,2,3,2,3,2,3,3],
      move: [3,0,3,0,3,3,0,0,3,0,3,3, 0,3,3,0,3,0,3,3,0,3,0,3, 3,0,3,3,0,3,0,3,0,3,3,0, 3,0,3,3,0,3,3,0,3,0,3,3, 0,3,0,3,3,0,3,3,0,3,0,3, 3,0,3,3,0,3,0,3,0,3,3,0, 3,0,3,3,0,3,3,0,3,3,0,3],
      water: [3,3,3,2,3,3,3,1,3,3,3,3, 3,3,2,3,3,3,3,2,3,3,2,3, 3,3,3,3,2,3,3,3,1,3,3,3, 3,3,3,3,2,3,3,3,3,3,3,3, 2,3,3,3,3,3,3,2,3,3,3,3, 3,3,3,2,3,3,3,2,3,3,3,3, 3,3,3,3,3,3,3,3,3,3,3,3]
    };
    let activeHeatmapTab = 'all';

    function renderHeatmap() {
      const grid = document.getElementById('heatmapGrid');
      const arr = heatmapData[activeHeatmapTab];
      grid.innerHTML = '';

      const levelClasses = [
        'bg-stone-100 border-stone-300',
        'bg-emerald-200 border-emerald-400',
        'bg-emerald-400 border-emerald-600',
        'bg-emerald-600 border-stone-900'
      ];

      let activeDays = 0;
      let maxRun = 0;
      let curRun = 0;

      arr.forEach((lvl, idx) => {
        if (lvl > 0) {
          activeDays++;
          curRun++;
          if (curRun > maxRun) maxRun = curRun;
        } else {
          curRun = 0;
        }

        const btn = document.createElement('button');
        btn.type = 'button';
        btn.title = `day ${idx + 1} · level ${lvl}/3 (click to paint)`;
        btn.className = `aspect-square rounded-[5px] border transition-transform hover:scale-110 active:scale-95 ${levelClasses[lvl]}`;
        btn.addEventListener('click', () => {
          arr[idx] = (arr[idx] + 1) % 4;
          renderHeatmap();
        });
        grid.appendChild(btn);
      });

      document.getElementById('heatmapSummary').textContent = `${activeDays} active days in last 12 weeks`;
      document.getElementById('heatmapStreakLabel').textContent = `best: ${maxRun} days`;

      document.querySelectorAll('.heatmap-tab').forEach((tab) => {
        const isSelected = tab.dataset.heatmapTab === activeHeatmapTab;
        tab.className = isSelected
          ? 'heatmap-tab px-2.5 py-1 rounded-lg border-2 border-stone-900 bg-stone-900 text-white text-xs font-mono-retro'
          : 'heatmap-tab px-2.5 py-1 rounded-lg border-2 border-stone-200 bg-white text-stone-700 hover:border-stone-900 text-xs font-mono-retro';
      });
    }

    document.querySelectorAll('.heatmap-tab').forEach((tab) => {
      tab.addEventListener('click', () => {
        activeHeatmapTab = tab.dataset.heatmapTab;
        renderHeatmap();
      });
    });
    renderHeatmap();

    // =========================================
    // 8. FEATURE 3: NUDGE TOGGLES & PREVIEW
    // =========================================
    const nudgeState = { morning: true, freeze: true, recap: false };

    function updateNudgeStatus() {
      const count = Object.values(nudgeState).filter(Boolean).length;
      document.getElementById('nudgeStatusText').textContent = `${count} gentle ${count === 1 ? 'nudge' : 'nudges'} active`;
    }

    document.querySelectorAll('.nudge-switch').forEach((sw) => {
      sw.addEventListener('click', () => {
        const key = sw.dataset.toggleNudge;
        nudgeState[key] = !nudgeState[key];
        const on = nudgeState[key];
        sw.setAttribute('aria-pressed', String(on));
        sw.classList.toggle('bg-emerald-500', on);
        sw.classList.toggle('bg-stone-300', !on);
        const knob = sw.querySelector('span');
        knob.classList.toggle('translate-x-5', on);
        knob.classList.toggle('translate-x-0.5', !on);
        updateNudgeStatus();
      });
    });

    document.getElementById('testNudgeBtn').addEventListener('click', () => {
      const time = document.getElementById('nudgeTimeSelect').value;
      showToast(`heytick · ${time}`, "psst! 2 mins of stretching keeps your 12-day streak alive. no pressure tho!", '^ω^');
    });

    // =========================================
    // 9. TESTIMONIALS (INTERACTIVE FOLLOW & LIKES)
    // =========================================
    const testimonials = [
      { id: 't1', name: 'maya lin', handle: '@mayabuilds', avatar: 'ML', bg: 'bg-yellow-200', text: 'first habit tracker i haven’t deleted after 4 days. the little kaomoji buddy in my menu bar actually makes me drink water lol', date: '5/30/26 · 10:22 PM', likes: 342, liked: false, following: false },
      { id: 't2', name: 'devon brooks', handle: '@devonships', avatar: 'DB', bg: 'bg-sky-200', text: 'please hide this from the hustle-bro productivity grifters so they don’t ruin how cozy and simple it is.', date: '4/27/26 · 8:14 AM', likes: 189, liked: false, following: false },
      { id: 't3', name: 'priya nair', handle: '@priyanair_', avatar: 'PN', bg: 'bg-pink-200', text: 'the auto streak freeze saved my 47-day reading streak when i had the flu. zero guilt, just picked right back up.', date: '6/11/26 · 6:40 PM', likes: 274, liked: false, following: false },
      { id: 't4', name: 'samir patel', handle: '@samirux', avatar: 'SP', bg: 'bg-emerald-200', text: 'my new favorite onboarding experience. literally clicked 3 habits and my whole week turned into a pixel game.', date: '5/18/26 · 1:51 PM', likes: 518, liked: false, following: false },
      { id: 't5', name: 'chloe tan', handle: '@chloetalks', avatar: 'CT', bg: 'bg-purple-200', text: 'used to screenshot my notion tracker and forget it existed. heytick sits right next to my clock so i just tap and move on.', date: '6/02/26 · 9:05 AM', likes: 146, liked: false, following: false },
      { id: 't6', name: 'lucas meyer', handle: '@lucasmeyer', avatar: 'LM', bg: 'bg-amber-200', text: 'me and 4 friends started a squad board for 10k steps + 20 pages a day. somehow we are on day 61??', date: '6/16/26 · 2:12 PM', likes: 203, liked: false, following: false }
    ];

    let popLikeId = null;

    function renderTestimonials() {
      const grid = document.getElementById('testimonialsGrid');
      grid.innerHTML = '';
      testimonials.forEach((t) => {
        const card = document.createElement('div');
        card.className = 'os-window-soft p-5 flex flex-col justify-between bg-white hover:-translate-y-0.5 transition-transform';
        card.innerHTML = `
          <div>
            <div class="flex items-center justify-between gap-2">
              <div class="flex items-center gap-2.5 min-w-0">
                <div class="w-9 h-9 rounded-full ${t.bg} border-2 border-stone-900 flex items-center justify-center font-mono-retro text-xs font-bold shrink-0">${t.avatar}</div>
                <div class="min-w-0">
                  <div class="text-sm font-bold text-stone-900 truncate">${t.name}</div>
                  <div class="text-xs font-mono-retro text-stone-500 truncate">${t.handle}</div>
                </div>
              </div>
              <button type="button" data-follow-id="${t.id}" class="text-xs font-mono-retro px-2.5 py-1 rounded-full border transition-colors shrink-0 ${
                t.following
                  ? 'bg-stone-900 text-white border-stone-900'
                  : 'bg-white text-stone-700 border-stone-300 hover:border-stone-900'
              }">${t.following ? 'following' : 'follow'}</button>
            </div>
            <p class="mt-3.5 text-sm text-stone-800 leading-relaxed">${t.text}</p>
          </div>
          <div class="mt-4 pt-3 border-t border-stone-100 flex items-center justify-between text-xs font-mono-retro text-stone-400">
            <span>${t.date}</span>
            <button type="button" data-like-id="${t.id}" class="inline-flex items-center gap-1 px-2 py-0.5 rounded-md hover:bg-pink-50 transition-colors ${t.liked ? 'text-pink-600 font-bold' : 'text-stone-500'} ${t.id === popLikeId ? 'heart-pop' : ''}">
              <span>${t.liked ? '♥' : '♡'}</span>
              <span>${t.likes}</span>
            </button>
          </div>
        `;
        grid.appendChild(card);
      });

      grid.querySelectorAll('[data-follow-id]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const item = testimonials.find((x) => x.id === btn.dataset.followId);
          if (item) {
            item.following = !item.following;
            renderTestimonials();
          }
        });
      });

      grid.querySelectorAll('[data-like-id]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const item = testimonials.find((x) => x.id === btn.dataset.likeId);
          if (item) {
            item.liked = !item.liked;
            item.likes += item.liked ? 1 : -1;
            popLikeId = item.liked ? item.id : null;
            renderTestimonials();
            popLikeId = null;
          }
        });
      });
    }
    renderTestimonials();

    // =========================================
    // 10. PRICING BILLING TOGGLE
    // =========================================
    let isYearly = true;
    const yearlyBtn = document.getElementById('billingYearlyBtn');
    const monthlyBtn = document.getElementById('billingMonthlyBtn');

    function updatePricingUI() {
      if (isYearly) {
        yearlyBtn.className = 'px-4 py-1.5 rounded-xl text-xs sm:text-sm font-semibold bg-stone-900 text-white transition-colors flex items-center gap-1.5';
        monthlyBtn.className = 'px-4 py-1.5 rounded-xl text-xs sm:text-sm font-semibold text-stone-600 hover:text-stone-900 transition-colors';
        document.getElementById('proPrice').textContent = '$4';
        document.getElementById('proSavings').classList.remove('hidden');
        document.getElementById('proBillingNote').textContent = 'per month, billed yearly';
        document.getElementById('squadPrice').textContent = '$12';
        document.getElementById('squadSavings').classList.remove('hidden');
        document.getElementById('squadBillingNote').textContent = 'per month, billed yearly';
      } else {
        monthlyBtn.className = 'px-4 py-1.5 rounded-xl text-xs sm:text-sm font-semibold bg-stone-900 text-white transition-colors';
        yearlyBtn.className = 'px-4 py-1.5 rounded-xl text-xs sm:text-sm font-semibold text-stone-600 hover:text-stone-900 transition-colors flex items-center gap-1.5';
        document.getElementById('proPrice').textContent = '$5';
        document.getElementById('proSavings').classList.add('hidden');
        document.getElementById('proBillingNote').textContent = 'per month, billed monthly';
        document.getElementById('squadPrice').textContent = '$15';
        document.getElementById('squadSavings').classList.add('hidden');
        document.getElementById('squadBillingNote').textContent = 'per month, billed monthly';
      }
      ['proPrice', 'squadPrice'].forEach((id) => {
        const el = document.getElementById(id);
        el.classList.remove('price-flip');
        void el.offsetWidth;
        el.classList.add('price-flip');
      });
    }

    yearlyBtn.addEventListener('click', () => { isYearly = true; updatePricingUI(); });
    monthlyBtn.addEventListener('click', () => { isYearly = false; updatePricingUI(); });

    // =========================================
    // 11. FAQ ACCORDION
    // =========================================
    const faqs = [
      { q: 'what is heytick?', a: 'a tiny, friendly habit buddy that lives in your mac/windows menu bar, phone widget, and browser. tap once to check off your daily habits, watch your pixel heatmap grow, and stay consistent without spreadsheet overwhelm.' },
      { q: 'is my habit data private?', a: 'yes. your check-ins are local-first and encrypted in sync. we never sell your routine data or show ads, and you can export or delete your entire account in one click.' },
      { q: 'what happens if i miss a day?', a: 'life happens! heytick includes automatic streak freeze shields so a sick day, flight, or chaotic tuesday never wipes out months of momentum.' },
      { q: 'does it work on mac, windows, ios & web?', a: 'yep! one account syncs seamlessly across mac (sonoma 14.2+), windows 10/11, ios widgets, and any web browser.' },
      { q: 'is it really free?', a: 'yes — the free plan lasts forever with up to 5 active habits, menu bar + mobile widgets, and no credit card needed. upgrade to pro ($4/mo yearly) only if you want unlimited habits, multi-year archives, and custom themes.' },
      { q: 'can i cancel anytime?', a: 'always. zero lock-in, cancel in one click from settings and keep access through the end of your billing period.' }
    ];

    const faqList = document.getElementById('faqList');
    faqList.innerHTML = '';
    faqs.forEach((item, idx) => {
      const wrap = document.createElement('div');
      wrap.className = 'os-window-soft bg-white overflow-hidden';
      wrap.innerHTML = `
        <button type="button" aria-expanded="${idx === 0 ? 'true' : 'false'}" class="faq-trigger w-full px-5 py-4 text-left flex items-center justify-between gap-4 hover:bg-stone-50 transition-colors">
          <span class="font-bold text-sm sm:text-base text-stone-900">${item.q}</span>
          <span class="faq-plus font-mono-retro text-lg font-bold text-stone-500 transition-transform ${idx === 0 ? 'rotate-45' : ''}">+</span>
        </button>
        <div class="faq-panel ${idx === 0 ? 'is-open' : ''}">
          <div class="faq-panel-inner text-sm text-stone-600 leading-relaxed">${item.a}</div>
        </div>
      `;
      const trigger = wrap.querySelector('.faq-trigger');
      const panel = wrap.querySelector('.faq-panel');
      const plus = wrap.querySelector('.faq-plus');
      trigger.addEventListener('click', () => {
        const isOpen = panel.classList.contains('is-open');
        panel.classList.toggle('is-open', !isOpen);
        plus.classList.toggle('rotate-45', !isOpen);
        trigger.setAttribute('aria-expanded', String(!isOpen));
      });
      faqList.appendChild(wrap);
    });

    // =========================================
    // 12. MODALS (DOWNLOAD, STUDENT, PRIVACY)
    // =========================================
    const modals = {
      download: document.getElementById('downloadModal'),
      student: document.getElementById('studentModal'),
      privacy: document.getElementById('privacyModal')
    };

    let selectedPlatform = 'Web App';

    function closeAllModals() {
      Object.values(modals).forEach((m) => m.classList.add('hidden'));
    }

    document.querySelectorAll('[data-open-modal]').forEach((btn) => {
      btn.addEventListener('click', () => {
        closeAllModals();
        const key = btn.dataset.openModal;
        const plan = btn.dataset.plan;
        if (key === 'download' && plan) {
          document.getElementById('modalPlanSub').textContent = `selected plan: ${plan} (${isYearly ? 'yearly' : 'monthly'}). pick your platform below:`;
        } else if (key === 'download') {
          document.getElementById('modalPlanSub').textContent = 'pick your platform or jump straight in with your email.';
        }
        if (modals[key]) modals[key].classList.remove('hidden');
      });
    });

    document.querySelectorAll('[data-close-modal]').forEach((btn) => {
      btn.addEventListener('click', closeAllModals);
    });

    Object.values(modals).forEach((modal) => {
      modal.addEventListener('click', (e) => {
        if (e.target === modal) closeAllModals();
      });
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeAllModals();
    });

    document.querySelectorAll('.platform-pick').forEach((btn) => {
      btn.addEventListener('click', () => {
        selectedPlatform = btn.dataset.platform;
        document.querySelectorAll('.platform-pick').forEach((b) => {
          b.classList.remove('bg-yellow-200');
          b.classList.add('bg-white');
        });
        btn.classList.remove('bg-white');
        btn.classList.add('bg-yellow-200');
      });
    });

    document.getElementById('signupForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const email = document.getElementById('signupEmail').value.trim();
      if (!email) return;
      const next = '/register?email=' + encodeURIComponent(email);
      navigate(next);
    });

    document.getElementById('studentForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const email = document.getElementById('studentEmail').value.trim();
      if (!email) return;
      document.getElementById('studentCodeBox').classList.remove('hidden');
      showToast('student verified!', 'use code STUDY50 for 50% off pro', '🎓');
    });

    document.getElementById('copyPromoBtn').addEventListener('click', () => {
      const code = 'STUDY50';
      const btn = document.getElementById('copyPromoBtn');
      const done = () => {
        btn.textContent = 'copied!';
        setTimeout(() => { btn.textContent = 'copy'; }, 1800);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(code).then(done).catch(() => {
          const ta = document.createElement('textarea');
          ta.value = code;
          document.body.appendChild(ta);
          ta.select();
          document.execCommand('copy');
          ta.remove();
          done();
        });
      } else {
        const ta = document.createElement('textarea');
        ta.value = code;
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        ta.remove();
        done();
      }
    });

    // =========================================
    // 13. HEYCLICKY-STYLE ANIMATIONS (SCROLL REVEAL, PARALLAX, DRAGGABLE STICKERS)
    // =========================================
    // Mark dynamic testimonial cards & FAQ items for staggered reveal
    document.querySelectorAll('#testimonialsGrid > div').forEach((card, i) => {
      card.classList.add('reveal-item');
      card.style.setProperty('--stagger', `${(i % 3) * 80}ms`);
    });
    document.querySelectorAll('#faqList > div').forEach((item, i) => {
      item.classList.add('reveal-item');
      item.style.setProperty('--stagger', `${i * 55}ms`);
    });

    if ('IntersectionObserver' in window) {
      revealObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            revealObserver.unobserve(entry.target);
          }
        });
      }, { threshold: 0.1, rootMargin: '0px 0px -30px 0px' });

      document.querySelectorAll('.reveal-item').forEach((el) => revealObserver.observe(el));
    } else {
      document.querySelectorAll('.reveal-item').forEach((el) => el.classList.add('is-visible'));
    }

    // Subtle Mouse Parallax on Hero Stickers
    const heroSection = document.querySelector('main > section');
    const parallaxEls = document.querySelectorAll('[data-parallax]');
    if (heroSection && parallaxEls.length) {
      heroSection.addEventListener('mousemove', (e) => {
        const rect = heroSection.getBoundingClientRect();
        const nx = (e.clientX - rect.left) / rect.width - 0.5;
        const ny = (e.clientY - rect.top) / rect.height - 0.5;
        parallaxEls.forEach((el) => {
          if (el.classList.contains('is-dragging') || el.dataset.hasBeenDragged === 'true') return;
          const depth = Number(el.dataset.parallax) || 12;
          el.style.setProperty('--px', `${(nx * depth).toFixed(1)}px`);
          el.style.setProperty('--py', `${(ny * depth).toFixed(1)}px`);
        });
      });
    }

    // Draggable Desktop Stickers
    document.querySelectorAll('[data-draggable="true"]').forEach((el) => {
      let dragging = false;
      let startX = 0, startY = 0;
      let origLeft = 0, origTop = 0;
      let moved = false;

      el.addEventListener('pointerdown', (e) => {
        dragging = true;
        moved = false;
        el.setPointerCapture(e.pointerId);
        const parentRect = el.offsetParent ? el.offsetParent.getBoundingClientRect() : { left: 0, top: 0 };
        const rect = el.getBoundingClientRect();
        origLeft = rect.left - parentRect.left;
        origTop = rect.top - parentRect.top;
        startX = e.clientX;
        startY = e.clientY;
        el.classList.add('is-dragging');
        el.style.left = `${origLeft}px`;
        el.style.top = `${origTop}px`;
        el.style.right = 'auto';
        el.style.bottom = 'auto';
      });

      el.addEventListener('pointermove', (e) => {
        if (!dragging) return;
        const dx = e.clientX - startX;
        const dy = e.clientY - startY;
        if (Math.abs(dx) > 4 || Math.abs(dy) > 4) moved = true;
        el.style.left = `${origLeft + dx}px`;
        el.style.top = `${origTop + dy}px`;
      });

      const endDrag = () => {
        if (!dragging) return;
        dragging = false;
        el.classList.remove('is-dragging');
        if (moved) {
          el.dataset.hasBeenDragged = 'true';
          el.dataset.justDragged = 'true';
        }
      };

      el.addEventListener('pointerup', endDrag);
      el.addEventListener('pointercancel', endDrag);
    });

    // Interactive Giant Footer Wordmark click burst
    const giantWordmark = document.getElementById('footerGiantWordmark');
    if (giantWordmark) {
      giantWordmark.querySelectorAll('.giant-letter').forEach((letter) => {
        letter.addEventListener('click', () => {
          letter.classList.remove('wiggle-hit');
          void letter.offsetWidth;
          letter.classList.add('wiggle-hit');
          setTimeout(() => letter.classList.remove('wiggle-hit'), 460);
          if (typeof confetti === 'function') {
            const rect = letter.getBoundingClientRect();
            confetti({
              particleCount: 18,
              spread: 50,
              origin: {
                x: (rect.left + rect.width / 2) / window.innerWidth,
                y: (rect.top + rect.height / 2) / window.innerHeight
              }
            });
          }
        });
      });
    }
  
  } finally {
    proto.addEventListener = origAdd;
  }

  return () => {
    stops.forEach((stop) => stop());
    intervals.forEach((id) => clearInterval(id));
    revealObserver?.disconnect();
    lofiAudio?.pause();
    rainAudio?.pause();
    lofiAudio?.remove();
  };
}
