// Đồng hồ buổi tập và nhắc nhở khi ngưng tập.
// - Giờ tính theo mốc thời gian thật (session.startedAt / session.endedAt),
//   nên thoát app rồi vào lại giờ vẫn đúng.
// - "Ngưng tập" = có buổi đang tập dở mà hơn 5 phút không chạm gì vào app.
//   Chỉ nhắc, không đổi giờ.
// - App đóng hẳn thì không thể bắn thông báo (web không có server). Mở lại app sau
//   hơn 5 phút thì hiện nhắc ngay.

const IDLE_LIMIT_MS  = 5 * 60 * 1000;
const TOUCH_KEY      = 'macroTracker_lastTouch';
const SAVE_EVERY_MS  = 5000;

let lastTouch     = Date.now();
let lastTouchSave = 0;
let idleWarned    = false;
let audioContext  = null;


// ---------- Định dạng giờ ----------

function pad2(number) {
    if (number < 10) {
        return '0' + number;
    }
    return String(number);
}

// 3725000 -> "01:02:05"
function clockText(ms) {
    const total   = Math.max(0, Math.floor(ms / 1000));
    const hours   = Math.floor(total / 3600);
    const minutes = Math.floor((total % 3600) / 60);
    const seconds = total % 60;
    return pad2(hours) + ':' + pad2(minutes) + ':' + pad2(seconds);
}

// 3725000 -> "1 h 02 min", 600000 -> "10 min"
function durationText(ms) {
    const totalMinutes = Math.max(1, Math.round(ms / 60000));
    const hours        = Math.floor(totalMinutes / 60);
    const minutes      = totalMinutes % 60;
    if (hours === 0) {
        return minutes + ' min';
    }
    return hours + ' h ' + pad2(minutes) + ' min';
}

// Thời lượng của buổi đã xong. Buổi cũ không có mốc giờ thì trả về 0.
function sessionDuration(session) {
    if (!session.startedAt || !session.endedAt) {
        return 0;
    }
    return session.endedAt - session.startedAt;
}


// ---------- Buổi đang tập dở ----------

function findActiveSession() {
    const found = allSessions().find(function (one) {
        return !isDone(one.session);
    });
    if (found) {
        return found.session;
    }
    return null;
}


// ---------- Ghi nhận lần chạm gần nhất ----------

function saveLastTouch(force) {
    const now = Date.now();
    if (!force && now - lastTouchSave < SAVE_EVERY_MS) {
        return;
    }
    lastTouchSave = now;
    try {
        localStorage.setItem(TOUCH_KEY, String(lastTouch));
    }
    catch (error) {
        // Không lưu được thì thôi, chỉ mất khả năng phát hiện khi app bị tắt hẳn
    }
}

function onTouch(event) {
    lastTouch  = Date.now();
    idleWarned = false;
    saveLastTouch(false);

    // Chạm ra ngoài banner thì ẩn banner. Chạm vào chính banner (2 nút) thì để nút tự xử lý.
    if (!event.target.closest || !event.target.closest('#idle-banner')) {
        hideIdleBanner();
    }

    // Trình duyệt chỉ cho phát âm sau khi người dùng đã chạm vào app
    if (!audioContext && window.AudioContext) {
        try {
            audioContext = new AudioContext();
        }
        catch (error) {
            audioContext = null;
        }
    }
}


// ---------- Nhắc nhở ----------

function beep() {
    if (!audioContext) {
        return;
    }
    try {
        audioContext.resume();
        for (let i = 0; i < 2; i++) {
            const oscillator = audioContext.createOscillator();
            const gain       = audioContext.createGain();
            const start      = audioContext.currentTime + i * 0.35;
            oscillator.frequency.value = 880;
            gain.gain.value            = 0.15;
            oscillator.connect(gain);
            gain.connect(audioContext.destination);
            oscillator.start(start);
            oscillator.stop(start + 0.2);
        }
    }
    catch (error) {
        // iPhone có thể chặn âm thanh (công tắc im lặng), banner vẫn hiện
    }
}

function showIdleBanner(message) {
    byId('idle-text').textContent = message;
    byId('idle-banner').hidden    = false;
}

function hideIdleBanner() {
    byId('idle-banner').hidden = true;
}

// Kiểm tra: có buổi đang tập mà đã im quá 5 phút thì nhắc
function checkIdle(wasAway) {
    const session = findActiveSession();
    if (!session) {
        return;
    }
    const idleMs = Date.now() - lastTouch;
    if (idleMs < IDLE_LIMIT_MS || idleWarned) {
        return;
    }
    idleWarned = true;

    let message = 'No activity for ' + durationText(idleMs) + '. Is your workout still going?';
    if (wasAway) {
        message = 'You were away for ' + durationText(idleMs) + '. Is your workout still going?';
    }
    showIdleBanner(message + ' The timer is still running.');
    beep();
}


// ---------- Đồng hồ trên màn hình buổi tập ----------

function updateSessionClock() {
    const element = document.getElementById('session-timer');
    if (!element) {
        return;
    }
    const session = findSession(element.dataset.session);
    if (session && session.startedAt) {
        element.textContent = clockText(Date.now() - session.startedAt);
    }
}

function tick() {
    updateSessionClock();
    if (!document.hidden) {
        checkIdle(false);
    }
}


// ---------- Khởi động ----------

function setupTimer() {
    // Lần chạm cuối của lần mở trước (để biết đã rời app bao lâu)
    try {
        const saved = Number(localStorage.getItem(TOUCH_KEY));
        if (saved > 0) {
            lastTouch = saved;
        }
    }
    catch (error) {
        lastTouch = Date.now();
    }

    for (const type of ['pointerdown', 'keydown', 'input', 'scroll']) {
        document.addEventListener(type, onTouch, { passive: true, capture: true });
    }

    document.addEventListener('visibilitychange', function () {
        if (document.hidden) {
            saveLastTouch(true);
        }
        else {
            checkIdle(true);
            updateSessionClock();
        }
    });

    byId('idle-continue').addEventListener('click', function () {
        hideIdleBanner();
    });

    byId('idle-open').addEventListener('click', function () {
        const session = findActiveSession();
        hideIdleBanner();
        if (session) {
            showTab('train');
            openSession(session.id);
        }
    });

    setInterval(tick, 1000);
    checkIdle(true);
}
