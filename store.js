// =====================================================================
// store.js : lưu dữ liệu và các hàm dùng chung
//
// Toàn bộ dữ liệu nằm trong 1 biến "db", lưu vào localStorage dạng JSON:
//   db.settings           : mục tiêu
//   db.foods              : kho món
//   db.cardioTypes        : loại cardio tự thêm
//   db.exercises          : danh sách bài tập
//   db.workouts           : các buổi tập mẫu tự tạo
//   db.days['2026-11-30'] : { meals: [], weight, steps, cardio: [], sessions: [], eggReduced }
// =====================================================================

const STORAGE_KEY = 'macroTracker_v1';

let db          = null;
let currentDate = todayString();


// ---------- Lưu / đọc ----------

function newDb() {
    const data = {
        version:     1,
        settings:    Object.assign({}, DEFAULT_SETTINGS),
        foods:       [],
        seededFoods: [],
        days:        {}
    };
    upgradeDb(data);
    return data;
}

// Chép những mục mới trong "defaults" vào "list".
// "seeded" ghi lại id đã từng chép, để món bạn đã xoá không tự quay lại.
function addNewDefaults(list, seeded, defaults) {
    for (const item of defaults) {
        if (!seeded.includes(item.id)) {
            list.push(Object.assign({}, item));
            seeded.push(item.id);
        }
    }
}

// Bổ sung phần còn thiếu vào dữ liệu, KHÔNG ghi đè thứ đã có
function upgradeDb(data) {
    if (!data.seededFoods) {
        data.seededFoods = V1_FOOD_IDS.slice();
    }

    for (const food of data.foods) {
        if (!food.group) {
            const original = DEFAULT_FOODS.find(function (item) {
                return item.id === food.id;
            });
            food.group = original ? original.group : 'khac';
        }
    }

    data.cardioTypes     = data.cardioTypes     || [];
    data.exercises       = data.exercises       || [];
    data.seededExercises = data.seededExercises || [];
    data.workouts        = data.workouts        || [];

    addNewDefaults(data.foods,     data.seededFoods,     DEFAULT_FOODS);
    addNewDefaults(data.exercises, data.seededExercises, DEFAULT_EXERCISES);
    addUpperWorkout(data);
    addLowerWorkout(data);
    setDefaultRepTargets(data);
    changeRepRangeTo4to10(data);
    markUniExercises(data);
    renameTransverseRow(data);
    renameFoodsToEnglish(data);
    updateTargets(data);
}

// Đổi macro mặc định cũ (130/46/168) sang mức mới, đúng 1 lần.
// Chỉ đổi khi cả 3 số còn đúng mức cũ. Đã tự sửa số nào thì giữ nguyên cả bộ.
function updateTargets(data) {
    if (data.seededTargets2) {
        return;
    }
    data.seededTargets2 = true;

    const settings = data.settings;
    const isOld    = settings.targetP === OLD_TARGETS.targetP
                  && settings.targetF === OLD_TARGETS.targetF
                  && settings.targetC === OLD_TARGETS.targetC;

    if (isOld) {
        settings.targetP = DEFAULT_SETTINGS.targetP;
        settings.targetF = DEFAULT_SETTINGS.targetF;
        settings.targetC = DEFAULT_SETTINGS.targetC;
    }
}

// Đổi tên tiếng Việt cũ của các món có sẵn sang tên tiếng Anh, đúng 1 lần.
// Món bạn đã tự sửa tên thì giữ nguyên. Nhật ký cũ cũng đổi theo cho đồng bộ.
function renameFoodsToEnglish(data) {
    if (data.seededEnglishFoods) {
        return;
    }
    data.seededEnglishFoods = true;

    for (const food of data.foods) {
        const original = DEFAULT_FOODS.find(function (item) {
            return item.id === food.id;
        });
        if (original && food.name === OLD_FOOD_NAMES[food.id]) {
            food.name = original.name;
        }
    }

    for (const date in data.days) {
        for (const entry of data.days[date].meals || []) {
            const original = DEFAULT_FOODS.find(function (item) {
                return item.id === entry.foodId;
            });
            if (original && entry.name === OLD_FOOD_NAMES[entry.foodId]) {
                entry.name = original.name;
            }
        }
    }
}

// Tên hiển thị của đơn vị (dữ liệu vẫn lưu đơn vị tiếng Việt)
function unitLabel(unit) {
    return UNIT_LABELS[unit] || unit;
}

// Đổi mọi bài tên "Transverse Row ..." hoặc "Kelso Shrug" (viết thiếu phần trong ngoặc) thành
// "Kelso Shrug (mid traps + rhomboids)", giống kiểu tên các bài trong buổi Upper.
// Chạy mỗi lần mở app (không đổi gì nếu tên đã đúng), nên bài tạo thêm sau này cũng được sửa.
// Đổi cả trong thư viện bài lẫn các buổi đã tập (theo tên), nên lịch sử và biểu đồ giữ nguyên.
const KELSO_NAME = 'Kelso Shrug (mid traps + rhomboids)';

function isKelsoOldName(name) {
    const text = plainText(name);
    return text.startsWith('transverse row') || text === 'kelso shrug';
}

function renameTransverseRow(data) {
    data.seededKelsoName = true;

    for (const exercise of data.exercises) {
        if (isKelsoOldName(exercise.name)) {
            exercise.name = KELSO_NAME;
        }
    }

    for (const date in data.days) {
        const sessions = data.days[date].sessions || [];
        for (const session of sessions) {
            for (const item of session.exercises) {
                if (isKelsoOldName(item.name)) {
                    item.name = KELSO_NAME;
                }
            }
        }
    }
}

// Tạo 1 buổi mẫu từ danh sách [tên bài, nhóm cơ]. Mỗi bài 1 set, chưa có kg.
// Bài chưa có thì tạo mới, tên bắt đầu bằng "Uni" thì đánh dấu "Tập từng bên".
function createWorkout(data, template) {
    const items = [];

    for (const [name, group] of template.rows) {
        let exercise = data.exercises.find(function (one) {
            return plainText(one.name) === plainText(name);
        });
        if (!exercise) {
            exercise = { id: newId(), group: group, kind: 'weight', name: name };
            data.exercises.push(exercise);
        }
        if (plainText(name).startsWith('uni ')) {
            exercise.uni = true;
        }
        const reps = defaultReps(exercise.kind);
        items.push({ exId: exercise.id, sets: 1, kg: null, repMin: reps.repMin, repMax: reps.repMax });
    }

    data.workouts.push({ id: newId(), name: template.name, items: items });
}

// Tạo buổi Upper có sẵn, đúng 1 lần (xoá đi thì không tự quay lại)
function addUpperWorkout(data) {
    if (data.seededUpper) {
        return;
    }
    data.seededUpper   = true;
    data.seededStarter = true;     // bản cũ từng tạo buổi Anterior, giờ không tạo nữa

    createWorkout(data, UPPER_WORKOUT);
}

// Tạo buổi Lower có sẵn, đúng 1 lần
function addLowerWorkout(data) {
    if (data.seededLower) {
        return;
    }
    data.seededLower = true;

    createWorkout(data, LOWER_WORKOUT);
}

// Đặt mục tiêu 4 - 10 reps cho mọi bài trong các buổi mẫu có sẵn, đúng 1 lần.
// Sau đó bạn sửa lại trong buổi mẫu thì app giữ số bạn sửa.
function setDefaultRepTargets(data) {
    if (data.seededReps) {
        return;
    }
    data.seededReps = true;

    for (const workout of data.workouts) {
        for (const item of workout.items) {
            const exercise = data.exercises.find(function (one) {
                return one.id === item.exId;
            });
            if (exercise) {
                Object.assign(item, defaultReps(exercise.kind));
            }
        }
    }
}

// Khoảng rep cũ là 6 - 8, đổi sang 4 - 10, đúng 1 lần.
// Chỉ đổi những bài còn đúng 6 - 8 (bài bạn đã tự sửa sang số khác thì giữ nguyên).
// Áp dụng cho buổi mẫu và buổi đang tập dở. Buổi đã xong giữ nguyên để lịch sử không đổi.
function changeRepRangeTo4to10(data) {
    if (data.seededRep4to10) {
        return;
    }
    data.seededRep4to10 = true;

    function fix(item) {
        if (item.repMin === 6 && item.repMax === 8) {
            item.repMin = 4;
            item.repMax = 10;
        }
    }

    for (const workout of data.workouts) {
        workout.items.forEach(fix);
    }

    for (const date in data.days) {
        for (const session of data.days[date].sessions || []) {
            if (session.done === false) {
                session.exercises.forEach(fix);
            }
        }
    }
}

// Xoá toàn bộ buổi mẫu và các buổi đã tập, đúng 1 lần, chỉ khi mở app (không chạy khi khôi phục sao lưu).
// Ăn uống, cân nặng, vận động (cardio) và danh sách bài tập được giữ nguyên.
function wipeOldTraining(data) {
    if (data.seededUpper) {
        return;
    }

    data.workouts = [];
    for (const date in data.days) {
        delete data.days[date].sessions;
    }
}

// Đánh dấu "Tập từng bên" cho các bài có tên bắt đầu bằng "Uni", đúng 1 lần
function markUniExercises(data) {
    if (data.seededUni) {
        return;
    }
    data.seededUni = true;

    for (const exercise of data.exercises) {
        if (plainText(exercise.name).startsWith('uni ') && exercise.kind !== 'time') {
            exercise.uni = true;
        }
    }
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
        alert('Cannot read the browser storage: ' + error.message);
    }

    if (text === null) {
        db = newDb();
        return;
    }

    try {
        const data = JSON.parse(text);
        if (!isValidDb(data)) {
            throw new Error('Invalid format');
        }
        wipeOldTraining(data);
        upgradeDb(data);
        db = data;
        saveDb();                  // lưu ngay để lần sau không xoá lại
    }
    catch (error) {
        // Giữ lại bản lỗi để còn cứu được, rồi mới tạo dữ liệu mới
        localStorage.setItem(STORAGE_KEY + '_loi', text);
        alert('The saved data is corrupted. The app started with new data; the corrupted copy is kept.');
        db = newDb();
    }
}

function saveDb() {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
    }
    catch (error) {
        alert('COULD NOT SAVE data: ' + error.message);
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
    return db.days[dateText] || { meals: [], cardio: [], sessions: [] };
}

// Lấy dữ liệu 1 ngày để GHI (chưa có thì tạo)
function editDay(dateText) {
    if (!db.days[dateText]) {
        db.days[dateText] = { meals: [], cardio: [], sessions: [] };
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


// ---------- Tìm kiếm ----------

// Bỏ dấu và chữ hoa: 'Ức gà' -> 'uc ga'
function plainText(text) {
    return String(text)
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/đ/g, 'd')
        .trim();
}

// Mọi từ gõ vào đều phải có trong tên
function matchSearch(name, query) {
    const plainName = plainText(name);
    return plainText(query).split(/\s+/).every(function (word) {
        return plainName.includes(word);
    });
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
