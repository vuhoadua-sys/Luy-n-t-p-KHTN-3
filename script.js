
// =====================================================
// HỘP QUÀ TRI THỨC – GAME GIÁNG SINH KHTN 3
// =====================================================

// KẾT NỐI GOOGLE SHEETS
const SUBMIT_URL = "https://script.google.com/macros/s/AKfycby6F8BzCtyCXSfNoEckavCq42zjPnSgkdm3CPpS5zcbIT4_yXFrccLYHyWkxQFOebGa/exec";

let current = 0, score = 0, correct = 0, wrong = 0;
let timedOut = 0, seconds = 300, timerId = null, locked = false;
let shuffledQuestions = [];
let student = { name: "", className: "" };
let startAt = null, questionStartedAt = null, records = [];

const $ = id => document.getElementById(id);


// =====================================================
// 1. ÂM THANH BÁO ĐÚNG / SAI
// =====================================================

function melody(happy) {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const notes = happy
      ? [523.25, 659.25, 783.99, 1046.5]
      : [392, 349.23, 293.66];

    let t = ctx.currentTime;

    notes.forEach((f, i) => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();

      o.type = "sine";
      o.frequency.value = f;

      g.gain.setValueAtTime(.0001, t + i * .18);
      g.gain.exponentialRampToValueAtTime(.12, t + i * .18 + .025);
      g.gain.exponentialRampToValueAtTime(.0001, t + i * .18 + .16);

      o.connect(g);
      g.connect(ctx.destination);

      o.start(t + i * .18);
      o.stop(t + i * .18 + .18);
    });

    setTimeout(() => ctx.close(), 1300);
  } catch (e) {
    console.log("Không phát được âm thanh:", e);
  }
}


// =====================================================
// 2. NHẠC NỀN GIÁNG SINH
// =====================================================

let bgAudio = null;
let bgTimer = null;
let bgIndex = 0;
let bgMuted = false;

const bgNotes = [
  659.25, 659.25, 659.25, 659.25,
  659.25, 659.25, 659.25, 783.99,
  523.25, 587.33, 659.25, 698.46,
  698.46, 698.46, 698.46, 659.25,
  659.25, 659.25, 659.25, 587.33,
  587.33, 659.25, 587.33, 783.99
];

function stopBackgroundMusic() {
  if (bgTimer) {
    clearInterval(bgTimer);
    bgTimer = null;
  }
}

function startBackgroundMusic() {
  stopBackgroundMusic();

  if (bgMuted) return;

  try {
    if (!bgAudio) {
      bgAudio = new (window.AudioContext || window.webkitAudioContext)();
    }

    bgAudio.resume();
    bgIndex = 0;

    function playNote() {
      if (bgMuted || !bgAudio) return;

      const frequency = bgNotes[bgIndex];

      const oscillator = bgAudio.createOscillator();
      const gain = bgAudio.createGain();

      oscillator.type = "sine";
      oscillator.frequency.value = frequency;

      const now = bgAudio.currentTime;

      // Âm lượng nhỏ để không lấn át âm thanh đúng/sai
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.025, now + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.28);

      oscillator.connect(gain);
      gain.connect(bgAudio.destination);

      oscillator.start(now);
      oscillator.stop(now + 0.3);

      bgIndex = (bgIndex + 1) % bgNotes.length;
    }

    playNote();
    bgTimer = setInterval(playNote, 320);

  } catch (e) {
    console.log("Không phát được nhạc nền:", e);
  }
}

function toggleBackgroundMusic() {
  bgMuted = !bgMuted;

  if (bgMuted) {
    stopBackgroundMusic();
  } else {
    startBackgroundMusic();
  }

  $("musicToggle").textContent =
    bgMuted ? "🔇 Bật nhạc" : "🔊 Tắt nhạc";
}


// =====================================================
// 3. XÁO TRỘN ĐÁP ÁN
// =====================================================

function shuffleOptions(q) {
  const arr = q.o.map((text, i) => ({
    text,
    correct: i === q.a
  }));

  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }

  return arr;
}


// =====================================================
// 4. BẮT ĐẦU GAME
// =====================================================

function start() {
  student.name = $("studentName").value.trim();
  student.className = $("studentClass").value.trim();

  if (!student.name || !student.className) {
    alert("Em hãy nhập đầy đủ họ tên và lớp nhé!");
    return;
  }

  current = 0;
  score = 0;
  correct = 0;
  wrong = 0;
  timedOut = 0;
  records = [];

  shuffledQuestions = window.QUESTIONS.map(q => ({
    ...q,
    choices: shuffleOptions(q)
  }));

  startAt = new Date();

  $("intro").classList.add("hidden");
  $("result").classList.add("hidden");
  $("game").classList.remove("hidden");

  showQuestion();
}


// =====================================================
// 5. HIỂN THỊ CÂU HỎI
// =====================================================

function showQuestion() {
  if (current >= shuffledQuestions.length) {
    finish();
    return;
  }

  // Mỗi câu mới: phát nhạc nền lại từ đầu
  startBackgroundMusic();

  locked = false;
  seconds = 300;
  questionStartedAt = Date.now();

  const q = shuffledQuestions[current];

  $("progress").textContent =
    `Câu ${current + 1}/${shuffledQuestions.length}`;

  $("score").textContent = score;
  $("qLabel").textContent = `CÂU ${current + 1}`;
  $("giftTitle").textContent = `Món quà số ${current + 1}`;

  $("giftIcon").textContent =
    ["🎁", "🎄", "⭐", "🔔", "🧦", "🍬"][current % 6];

  $("questionText").textContent = q.q;

  const img = $("questionImage");

  if (q.img) {
    img.src = q.img;
    img.classList.remove("hidden");
  } else {
    img.classList.add("hidden");
    img.removeAttribute("src");
  }

  const box = $("options");
  box.innerHTML = "";

  q.choices.forEach((choice, i) => {
    const b = document.createElement("button");

    b.className = "option";
    b.innerHTML = `<span class="letter">${"ABCD"[i]}</span><span></span>`;

    b.querySelector("span:last-child").textContent = choice.text;

    b.addEventListener("click", () => answer(i));

    box.appendChild(b);
  });

  $("feedback").textContent = "";

  $("answeredCount").textContent =
    `Đã xử lý: ${current}/${shuffledQuestions.length}`;

  updateTimer();

  clearInterval(timerId);

  timerId = setInterval(() => {
    seconds--;
    updateTimer();

    if (seconds <= 0) {
      timeoutQuestion();
    }
  }, 1000);
}


// =====================================================
// 6. ĐỒNG HỒ ĐẾM NGƯỢC
// =====================================================

function updateTimer() {
  $("timer").textContent =
    `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;

  $("timer").parentElement.classList.toggle(
    "urgent",
    seconds <= 30
  );
}


// =====================================================
// 7. TRẢ LỜI CÂU HỎI
// =====================================================

function answer(i) {
  if (locked) return;

  locked = true;
  clearInterval(timerId);

  // Tạm dừng nhạc nền để nghe âm thanh báo kết quả
  stopBackgroundMusic();

  const q = shuffledQuestions[current];
  const chosen = q.choices[i];

  const buttons = [...$("options").children];

  buttons.forEach((b, k) => {
    b.disabled = true;

    if (q.choices[k].correct) {
      b.classList.add("correct");
    } else if (k === i) {
      b.classList.add("wrong");
    } else {
      b.classList.add("dim");
    }
  });

  const elapsed =
    Math.round((Date.now() - questionStartedAt) / 1000);

  if (chosen.correct) {
    score += 5;
    correct++;

    $("feedback").textContent =
      "🎉 Chính xác! Một món quà tri thức dành cho em!";

    melody(true);

    records.push({
      question: current + 1,
      result: "Đúng",
      seconds: elapsed,
      points: 5
    });

  } else {
    score -= 2;
    wrong++;

    $("feedback").textContent =
      `💔 Chưa chính xác! Đáp án đúng: ${"ABCD"[q.choices.findIndex(x => x.correct)]}.`;

    melody(false);

    records.push({
      question: current + 1,
      result: "Sai",
      seconds: elapsed,
      points: -2
    });
  }

  $("score").textContent = score;

  $("answeredCount").textContent =
    `Đã xử lý: ${current + 1}/${shuffledQuestions.length}`;

  setTimeout(() => {
    current++;
    showQuestion();
  }, 1900);
}


// =====================================================
// 8. HẾT THỜI GIAN
// =====================================================

function timeoutQuestion() {
  if (locked) return;

  locked = true;
  clearInterval(timerId);

  stopBackgroundMusic();

  score -= 2;
  timedOut++;

  const q = shuffledQuestions[current];
  const buttons = [...$("options").children];

  buttons.forEach((b, k) => {
    b.disabled = true;

    if (q.choices[k].correct) {
      b.classList.add("correct");
    } else {
      b.classList.add("dim");
    }
  });

  $("feedback").textContent =
    "⌛ Hết giờ! Em bị trừ 2 điểm. Cùng mở món quà tiếp theo nhé!";

  melody(false);

  records.push({
    question: current + 1,
    result: "Hết giờ",
    seconds: 300,
    points: -2
  });

  $("score").textContent = score;

  $("answeredCount").textContent =
    `Đã xử lý: ${current + 1}/${shuffledQuestions.length}`;

  setTimeout(() => {
    current++;
    showQuestion();
  }, 1900);
}


// =====================================================
// 9. KẾT THÚC VÀ GỬI KẾT QUẢ
// =====================================================

function finish() {
  clearInterval(timerId);
  stopBackgroundMusic();

  $("game").classList.add("hidden");
  $("result").classList.remove("hidden");

  $("thanks").textContent =
    `${student.name} · Lớp ${student.className} · Hoàn thành ${shuffledQuestions.length} câu hỏi.`;

  $("finalScore").textContent = score;
  $("correctCount").textContent = correct;
  $("wrongCount").textContent = wrong;
  $("timeoutCount").textContent = timedOut;

  $("saveStatus").textContent =
    "Đang gửi kết quả về bảng thống kê của giáo viên…";

  const payload = {
    name: student.name,
    className: student.className,
    score,
    correct,
    wrong,
    timedOut,
    total: shuffledQuestions.length,
    durationSeconds: Math.round((Date.now() - startAt) / 1000),
    finishedAt: new Date().toISOString(),
    details: records
  };

  if (SUBMIT_URL.startsWith("https://script.google.com/")) {
    fetch(SUBMIT_URL, {
      method: "POST",
      mode: "no-cors",
      headers: {
        "Content-Type": "text/plain;charset=utf-8"
      },
      body: JSON.stringify(payload)
    })
    .then(() => {
      $("saveStatus").textContent =
        "Đã gửi yêu cầu lưu kết quả. Bảng tính sẽ cập nhật sau ít giây.";

      loadLeaderboard(payload);
    })
    .catch(() => {
      $("saveStatus").textContent =
        "Chưa gửi được kết quả. Cô cần kiểm tra kết nối hoặc URL Apps Script.";
    });

  } else {
    $("saveStatus").textContent =
      "Game đang ở chế độ thử. Chưa kết nối Google Sheets.";

    loadLeaderboard(payload);
  }
}


// =====================================================
// 10. BẢNG XẾP HẠNG
// =====================================================

function loadLeaderboard(me) {
  if (!SUBMIT_URL.startsWith("https://script.google.com/")) {
    $("leaderboard").textContent =
      "Bảng xếp hạng trực tuyến sẽ xuất hiện sau khi cô kết nối Google Sheets.";

    return;
  }

  const cb = "lb_" + Date.now();

  window[cb] = data => {
    const list = data && data.rows ? data.rows : [];

    if (!list.length) {
      $("leaderboard").textContent =
        "Chưa có dữ liệu xếp hạng.";

      return;
    }

    const sorted = list.slice().sort(
      (a, b) =>
        Number(b.score) - Number(a.score) ||
        Number(a.durationSeconds) - Number(b.durationSeconds)
    );

    const mine = sorted.findIndex(
      x =>
        x.name === me.name &&
        x.className === me.className &&
        Number(x.score) === me.score
    );

    $("leaderboard").innerHTML =
      sorted.slice(0, 10).map((r, i) =>
        `<div class="rank-row ${i === mine ? "me" : ""}">
          <span class="rank">${i + 1}</span>
          <span>${escapeHtml(r.name)} · ${escapeHtml(r.className)}</span>
          <b>${r.score} điểm</b>
        </div>`
      ).join("") +
      (mine >= 10
        ? `<p>Thứ hạng của em: ${mine + 1}/${sorted.length}</p>`
        : "");

    delete window[cb];
  };

  const s = document.createElement("script");

  s.src =
    SUBMIT_URL +
    "?action=leaderboard&callback=" +
    cb +
    "&t=" +
    Date.now();

  s.onerror = () => {
    $("leaderboard").textContent =
      "Chưa tải được bảng xếp hạng. Cô kiểm tra quyền truy cập Web App nhé.";
  };

  document.body.appendChild(s);
}


// =====================================================
// 11. LỌC KÝ TỰ HTML
// =====================================================

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, c => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  }[c]));
}


// =====================================================
// 12. CÁC NÚT ĐIỀU KHIỂN
// =====================================================

$("startBtn").addEventListener("click", start);

$("musicToggle").addEventListener(
  "click",
  toggleBackgroundMusic
);

$("playAgain").addEventListener("click", () => {
  stopBackgroundMusic();

  $("result").classList.add("hidden");
  $("intro").classList.remove("hidden");

  $("studentName").value = student.name;
  $("studentClass").value = student.className;
});
