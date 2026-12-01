// =====================================================================
// store.js : lưu dữ liệu và các hàm dùng chung
//
// Toàn bộ dữ liệu nằm trong 1 biến "db", lưu vào localStorage dạng JSON:
//   db.settings           : mục tiêu
//   db.foods              : kho món
//   db.days['2026-11-30'] : { meals: [], weight, steps, cardio: [], eggReduced }
// =====================================================================

const STORAGE_KEY = 'macroTracker_v1';

let db          = null;
let currentDate = todayString();


// ---------- Lưu / đọc ----------

function newDb() {
    return {
        version:  1,
        settings: Object.assign({}, DEFAULT_SETTINGS),
        foods:    JSON.parse(JSON.stringify(DEFAULT_FOODS)),
        days:     {}
    };
}

function isValidDb(data) {
    if (!data || data.version !== 1) {
        return false;
    }
    if (!data.settings || !Array.isArray(data.foods) || !data.days) {
        return false;
    }
    return true;
}

function loadDb() {
    let text = null;
    try {
        text = localStorage.getItem(STORAGE_KEY);
    }
    catch (error) {
        alert('Không đọc được bộ nhớ của trình duyệt: ' + error.message);
    }

    if (text === null) {
        db = newDb();
        return;
    }

    try {
        const data = JSON.parse(text);
        if (!isValidDb(data)) {
            throw new Error('Sai định dạng');
        }
        db = data;
    }
    catch (error) {
        // Giữ lại bản lỗi để còn cứu được, rồi mới tạo dữ liệu mới
        localStorage.setItem(STORAGE_KEY + '_loi', text);
        alert('Dữ liệu đã lưu bị lỗi. App tạo dữ liệu mới, bản lỗi vẫn được giữ lại.');
        db = newDb();
    }
}

function saveDb() {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
    }
    catch (error) {
        alert('KHÔNG LƯU ĐƯỢC dữ liệu: ' + error.message);
    }
}


// ---------- Ngày ----------

function pad2(number) {
    return String(number).padStart(2, '0');
}

// Date -> '2026-11-30' (theo giờ trên máy)
function dateToString(date) {
    return date.getFullYear() + '-' + pad2(date.getMonth() + 1) + '-' + pad2(date.getDate());
}

function stringToDate(text) {
    const parts = text.split('-');
    return new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
}

function todayString() {
    return dateToString(new Date());
}

function addDays(text, count) {
    const date = stringToDate(text);
    date.setDate(date.getDate() + count);
    return dateToString(date);
}

// '2026-11-30' -> '30/11'
function shortDate(text) {
    const parts = text.split('-');
    return parts[2] + '/' + parts[1];
}

// Lấy dữ liệu 1 ngày để ĐỌC (không tạo ngày mới)
function readDay(dateText) {
    return db.days[dateText] || { meals: [], cardio: [] };
}

// Lấy dữ liệu 1 ngày để GHI (chưa có thì tạo)
function editDay(dateText) {
    if (!db.days[dateText]) {
        db.days[dateText] = { meals: [], cardio: [] };
    }
    return db.days[dateText];
}


// ---------- Số ----------

// Đọc số người dùng gõ, chấp nhận cả dấu phẩy. Trả về null nếu không hợp lệ.
function parseNumber(text) {
    const clean = String(text).trim().replace(',', '.');
    if (clean === '') {
        return null;
    }
    const value = Number(clean);
    if (!Number.isFinite(value) || value < 0) {
        return null;
    }
    return value;
}

function round1(value) {
    return Math.round(value * 10) / 10;
}

function newId() {
    return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}


// ---------- Dinh dưỡng ----------

function kcalOf(p, f, c) {
    return p * 4 + f * 9 + c * 4;
}

// Macro của 1 dòng trong nhật ký ăn
function entryMacro(entry) {
    const grams = entry.amount * entry.gramsPerUnit;
    const p     = entry.p * grams / 100;
    const f     = entry.f * grams / 100;
    const c     = entry.c * grams / 100;
    return { p: p, f: f, c: c, kcal: kcalOf(p, f, c) };
}

function sumMacro(entries) {
    const total = { p: 0, f: 0, c: 0, kcal: 0 };
    for (const entry of entries) {
        const macro = entryMacro(entry);
        total.p    += macro.p;
        total.f    += macro.f;
        total.c    += macro.c;
        total.kcal += macro.kcal;
    }
    return total;
}

function findFood(foodId) {
    return db.foods.find(function (food) {
        return food.id === foodId;
    });
}

// Chép thông tin món vào nhật ký. Sau này sửa kho món thì ngày cũ không bị đổi.
function makeEntry(food, amount, meal) {
    return {
        id:           newId(),
        foodId:       food.id,
        name:         food.name,
        unit:         food.unit,
        gramsPerUnit: food.gramsPerUnit,
        p:            food.p,
        f:            food.f,
        c:            food.c,
        amount:       amount,
        meal:         meal
    };
}


// ---------- Hiển thị ----------

function byId(id) {
    return document.getElementById(id);
}

// Chặn ký tự đặc biệt trong tên do người dùng nhập
function escapeHtml(text) {
    return String(text)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
}

// Gán giá trị cho ô nhập, trừ khi người dùng đang gõ vào ô đó
function setInput(id, value) {
    const input = byId(id);
    if (document.activeElement !== input) {
        input.value = value;
    }
}

let toastTimer = null;

function showToast(message) {
    const toast       = byId('toast');
    toast.textContent = message;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
        toast.classList.remove('show');
    }, 1800);
}
