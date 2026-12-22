// =====================================================================
// suggest.js : gợi ý món ăn ở tab "Hôm nay"
//
// 1) Hôm đó chưa ghi món nào : hiện thực đơn chuẩn (ăn gạo hoặc khoai lang).
// 2) Đã ăn dở / ăn ngoài     : hiện các món lấp phần macro còn thiếu.
//                              Thứ tự ưu tiên: đạm, rồi carb, rồi béo.
// Con số chỉ mang tính tương đối: làm tròn cho dễ cân.
// =====================================================================

const SUGGEST_SHOW       = 5;     // tối đa bao nhiêu lựa chọn mỗi macro
const SUGGEST_MIN_LEFT_P = 8;     // đạm còn thiếu ít hơn số này (g) thì coi như đủ
const SUGGEST_MIN_LEFT_C = 15;    // carb còn thiếu ít hơn số này (g) thì coi như đủ
const SUGGEST_MIN_LEFT_F = 8;     // béo còn thiếu ít hơn số này (g) thì không gợi ý
const SUGGEST_FAT_SLACK  = 8;     // món đạm được phép vượt phần béo còn lại tối đa bao nhiêu g
const SUGGEST_MAX_UNITS  = 4;     // món tính theo quả/hộp: phải ăn nhiều hơn số này thì bỏ qua
const SUGGEST_MAX_GRAMS  = 1000;  // món nào phải ăn nhiều hơn số gram này thì bỏ qua
const SUGGEST_VEG_GRAMS  = 200;   // gợi ý rau nếu hôm đó ăn ít hơn số gram này


// ---------- Tính lượng ----------

// Macro của `amount` đơn vị món `food` (amount tính theo đơn vị của món)
function foodMacro(food, amount) {
    const grams = amount * food.gramsPerUnit;
    const p     = food.p * grams / 100;
    const f     = food.f * grams / 100;
    const c     = food.c * grams / 100;
    return { p: p, f: f, c: c, kcal: kcalOf(p, f, c) };
}

// Làm tròn lượng cho dễ cân: món tính gram thì tròn 5 g, món tính quả/hộp thì tròn số nguyên.
// Trả về 0 nếu món này không có macro cần lấp.
function roundAmount(food, grams) {
    if (food.unit === 'g') {
        return Math.round(grams / 5) * 5;
    }
    return Math.round(grams / food.gramsPerUnit);
}

// Lượng món `food` để đủ `need` gram macro (key là 'p', 'f' hoặc 'c'). Trả về null nếu không dùng được.
function amountToCover(food, key, need) {
    if (food[key] <= 0) {
        return null;
    }

    const grams  = need / food[key] * 100;
    const amount = roundAmount(food, grams);
    if (amount <= 0 || amount * food.gramsPerUnit > SUGGEST_MAX_GRAMS) {
        return null;
    }
    return amount;
}

function amountText(food, amount) {
    if (food.unit === 'g') {
        return amount + ' g';
    }
    return amount + ' ' + unitLabel(food.unit);
}


// ---------- Dựng danh sách lựa chọn ----------

// Các món trong `ids` lấp được `need` gram macro `key`.
// `maxFat` : món làm béo vượt quá số này thì bỏ (null = không giới hạn)
function buildOptions(ids, key, need, maxFat) {
    const options = [];

    for (const id of ids) {
        const food = findFood(id);
        if (!food) {
            continue;
        }

        const amount = amountToCover(food, key, need);
        if (amount === null) {
            continue;
        }
        // Món tính theo quả/hộp mà phải ăn quá nhiều thì bỏ (vd 7 quả chuối)
        if (food.unit !== 'g' && amount > SUGGEST_MAX_UNITS) {
            continue;
        }

        const macro = foodMacro(food, amount);
        if (maxFat !== null && macro.f > maxFat) {
            continue;
        }
        options.push({ food: food, amount: amount, macro: macro });
    }
    return options.slice(0, SUGGEST_SHOW);
}

function optionHtml(option) {
    const macro = option.macro;
    return '<div class="line">'
         +     '<span class="grow">' + escapeHtml(option.food.name) + ' <b>' + amountText(option.food, option.amount) + '</b><br>'
         +         '<span class="muted">P ' + Math.round(macro.p) + ' · F ' + Math.round(macro.f)
         +         ' · C ' + Math.round(macro.c) + ' · ' + Math.round(macro.kcal) + ' kcal</span></span>'
         +     '<button class="small go" data-action="suggest-add" data-food="' + option.food.id
         +         '" data-amount="' + option.amount + '">Add</button>'
         + '</div>';
}

function sectionHtml(title, left, options, emptyText) {
    let html = '<div class="suggest-title">' + title + ' <span class="muted">· ' + left + '</span></div>';

    if (options.length === 0) {
        return html + '<p class="muted">' + emptyText + '</p>';
    }
    for (const option of options) {
        html += optionHtml(option);
    }
    return html;
}


// ---------- Thực đơn chuẩn (hôm đó chưa ăn gì) ----------

function menuTotal(menu) {
    const entries = [];
    for (const item of menu) {
        const food = findFood(item.foodId);
        if (food) {
            entries.push(makeEntry(food, item.amount, ''));
        }
    }
    return sumMacro(entries);
}

function menuLinesHtml(menu) {
    let html = '';
    for (const item of menu) {
        const food = findFood(item.foodId);
        if (food) {
            html += '<div class="line"><span class="grow">' + escapeHtml(food.name) + '</span>'
                 +  '<b>' + amountText(food, item.amount) + '</b></div>';
        }
    }
    return html;
}

function standardMenuHtml() {
    const total = menuTotal(DAILY_MENU);

    return '<b>Suggested day</b> <span class="muted">· nothing logged yet</span>'
         + '<p class="muted">Standard menu ≈ ' + Math.round(total.kcal) + ' kcal · P ' + Math.round(total.p)
         + ' · F ' + Math.round(total.f) + ' · C ' + Math.round(total.c) + '. Rice is raw weight.</p>'
         + menuLinesHtml(DAILY_MENU)
         + '<div class="suggest-buttons">'
         +     '<button class="primary" data-action="suggest-menu" data-menu="gao">Add menu with rice</button>'
         +     '<button class="primary" data-action="suggest-menu" data-menu="khoai">Add menu with sweet potato</button>'
         + '</div>'
         + '<p class="muted">Sweet potato version: 635 g sweet potato instead of 160 g rice.</p>';
}


// ---------- Gợi ý lấp phần còn thiếu ----------

// Tổng gram rau đã ghi trong ngày
function vegGramsEaten(day) {
    let grams = 0;
    for (const entry of day.meals) {
        const food = findFood(entry.foodId);
        if (food && food.group === 'rau') {
            grams += entry.amount * entry.gramsPerUnit;
        }
    }
    return grams;
}

function fillGapHtml(day, total, target) {
    const left = {
        p: target.p - total.p,
        f: target.f - total.f,
        c: target.c - total.c
    };
    const leftKcal = kcalOf(target.p, target.f, target.c) - total.kcal;

    let html = '<b>Suggestions</b> <span class="muted">· to fill what is left (rough). Priority: protein, carb, fat.</span>';

    if (leftKcal < 50) {
        html += '<p class="muted">Already at the calorie target. Only vegetables are worth adding.</p>';
    }
    else {
        // Béo còn lại ít thì không chọn món đạm quá béo
        const maxFat = Math.max(left.f, 0) + SUGGEST_FAT_SLACK;

        if (left.p >= SUGGEST_MIN_LEFT_P) {
            html += sectionHtml('Protein', Math.round(left.p) + ' g left',
                                buildOptions(SUGGEST_PROTEIN, 'p', left.p, maxFat),
                                'No lean option fits the fat that is left.');
        }
        else {
            html += '<p class="muted">Protein: on target.</p>';
        }

        if (left.c >= SUGGEST_MIN_LEFT_C) {
            html += sectionHtml('Carb', Math.round(left.c) + ' g left',
                                buildOptions(SUGGEST_CARB, 'c', left.c, maxFat),
                                'Nothing fits.');
        }
        else {
            html += '<p class="muted">Carb: on target.</p>';
        }

        if (left.f >= SUGGEST_MIN_LEFT_F) {
            html += sectionHtml('Fat (lowest priority)', Math.round(left.f) + ' g left',
                                buildOptions(SUGGEST_FAT, 'f', left.f, null),
                                'Nothing fits.');
        }
        else {
            html += '<p class="muted">Fat: on target or over, so skip fatty foods.</p>';
        }
    }

    if (vegGramsEaten(day) < SUGGEST_VEG_GRAMS) {
        const veg = findFood(SUGGEST_VEG);
        if (veg) {
            html += sectionHtml('Vegetables (optional)', 'under ' + SUGGEST_VEG_GRAMS + ' g today',
                                [{ food: veg, amount: SUGGEST_VEG_GRAMS, macro: foodMacro(veg, SUGGEST_VEG_GRAMS) }], '');
        }
    }
    return html;
}


// ---------- Vẽ và gắn sự kiện ----------

function renderSuggest() {
    const day      = readDay(currentDate);
    const total    = sumMacro(day.meals);
    const settings = db.settings;
    const target   = { p: settings.targetP, f: settings.targetF, c: settings.targetC };
    const box      = byId('today-suggest');

    if (day.meals.length === 0) {
        box.innerHTML = standardMenuHtml();
    }
    else {
        box.innerHTML = fillGapHtml(day, total, target);
    }
}

function addSuggested(foodId, amount) {
    const food = findFood(foodId);
    if (!food) {
        alert('This food is no longer in the food library.');
        return;
    }

    editDay(currentDate).meals.push(makeEntry(food, amount, ''));
    saveDb();
    renderAll();
    showToast('Added ' + food.name);
}

function addSuggestedMenu(menuName) {
    let menu = DAILY_MENU;
    if (menuName === 'khoai') {
        menu = DAILY_MENU_KHOAI;
    }

    const day     = editDay(currentDate);
    const missing = [];

    for (const item of menu) {
        const food = findFood(item.foodId);
        if (food) {
            day.meals.push(makeEntry(food, item.amount, ''));
        }
        else {
            missing.push(item.foodId);
        }
    }

    saveDb();
    renderAll();

    if (missing.length > 0) {
        alert('Missing from the food library (deleted): ' + missing.join(', '));
    }
}

function setupSuggest() {
    byId('today-suggest').addEventListener('click', function (event) {
        const button = event.target.closest('button');
        if (!button) {
            return;
        }

        if (button.dataset.action === 'suggest-add') {
            addSuggested(button.dataset.food, Number(button.dataset.amount));
        }
        else if (button.dataset.action === 'suggest-menu') {
            addSuggestedMenu(button.dataset.menu);
        }
    });
}
