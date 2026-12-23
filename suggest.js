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
const SUGGEST_FAT_MAX    = 20;    // gợi ý béo chỉ lấp tối đa chừng này g (béo là ưu tiên cuối)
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

function optionHtml(option, mark) {
    const macro = option.macro;
    if (mark === undefined) {
        mark = '';
    }
    return '<div class="line">'
         +     '<span class="grow">' + mark + escapeHtml(option.food.name) + ' <b>' + amountText(option.food, option.amount) + '</b><br>'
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


// ---------- Thực đơn chuẩn (chỉ để xem, mỗi món có nút Add riêng) ----------

let suggestBase     = 'gao';    // nền carb đang xem: 'gao' hoặc 'khoai'
let suggestMenuOpen = false;    // khung "Standard menu" đang mở hay đóng (giữ nguyên khi vẽ lại)

function currentMenu() {
    if (suggestBase === 'khoai') {
        return DAILY_MENU_KHOAI;
    }
    return DAILY_MENU;
}

// Tổng lượng món `foodId` đã ghi trong ngày (0 nếu chưa ghi)
function loggedAmount(day, foodId) {
    let amount = 0;
    for (const entry of day.meals) {
        if (entry.foodId === foodId) {
            amount += entry.amount;
        }
    }
    return amount;
}

// Thứ tự giảm bớt món cố định khi macro đã đủ (món đầu danh sách giảm trước)
const MENU_DROP_FAT     = ['trungvit', 'trungga'];            // béo đã đủ → bỏ trứng
const MENU_DROP_PROTEIN = ['trungvit', 'trungga', 'suachua']; // đạm đã đủ → bỏ trứng, sữa chua
const MENU_DROP_CARB    = ['chuoi'];                          // carb đã đủ → bỏ chuối

// Thực đơn chuẩn tự co giãn theo phần macro còn lại:
// - Món đã ghi: giữ nguyên (đánh dấu ✓), lượng đã ăn.
// - Rau, trứng, chuối, sữa chua chưa ghi: giữ lượng trong DAILY_MENU, nhưng giảm bớt (hoặc bỏ) nếu macro đó đã đủ.
// - Gạo/khoai (món tinh bột đầu tiên) tính theo carb còn lại, ức gà tính theo đạm còn lại.
// Trả về { lines: [{ food, amount, macro, done }], total: macro cả ngày nếu ăn đúng thực đơn }
function adaptMenu(menu, day, target) {
    const eaten = sumMacro(day.meals);
    const left  = { p: target.p - eaten.p, f: target.f - eaten.f, c: target.c - eaten.c };

    // Phân loại các món trong thực đơn
    const logged = [];   // món đã ghi
    const fixed  = [];   // món cố định chưa ghi
    let baseFood    = null;
    let proteinFood = null;

    for (const item of menu) {
        const food = findFood(item.foodId);
        if (!food) {
            continue;
        }

        const amountLogged = loggedAmount(day, item.foodId);
        if (amountLogged > 0) {
            logged.push({ food: food, amount: amountLogged, macro: foodMacro(food, amountLogged), done: true });
        }
        else if (baseFood === null && food.group === 'tinhbot') {
            baseFood = food;
        }
        else if (item.foodId === 'ucga') {
            proteinFood = food;
        }
        else {
            fixed.push({ food: food, amount: item.amount, macro: foodMacro(food, item.amount), done: false });
        }
    }

    // Giảm dần từng đơn vị (quả/hộp) của món cố định cho đến khi vừa phần macro còn lại, hết thì bỏ món
    const shrinkFixed = function (ids, key) {
        for (const id of ids) {
            for (let i = 0; i < fixed.length; i++) {
                if (fixed[i].food.id !== id) {
                    continue;
                }

                while (fixed[i].amount > 0 && left[key] - fixedSum(key) < 0) {
                    fixed[i].amount -= 1;
                    fixed[i].macro   = foodMacro(fixed[i].food, fixed[i].amount);
                }
                if (fixed[i].amount <= 0) {
                    fixed.splice(i, 1);
                }
                break;
            }
        }
    };
    const fixedSum = function (key) {
        let sum = 0;
        for (const line of fixed) {
            sum += line.macro[key];
        }
        return sum;
    };
    shrinkFixed(MENU_DROP_FAT,     'f');
    shrinkFixed(MENU_DROP_PROTEIN, 'p');
    shrinkFixed(MENU_DROP_CARB,    'c');

    let fixedP = 0;
    let fixedC = 0;
    for (const line of fixed) {
        fixedP += line.macro.p;
        fixedC += line.macro.c;
    }

    // Carb nền lấp phần carb còn lại sau các món cố định
    let baseLine = null;
    if (baseFood !== null) {
        const needC = left.c - fixedC;
        if (needC > 0) {
            const amount = roundAmount(baseFood, needC / baseFood.c * 100);
            if (amount > 0) {
                baseLine = { food: baseFood, amount: amount, macro: foodMacro(baseFood, amount), done: false };
                left.p  -= baseLine.macro.p;
            }
        }
    }

    // Ức gà lấp phần đạm còn lại (sau món cố định và carb nền)
    let proteinLine = null;
    if (proteinFood !== null) {
        const needP = left.p - fixedP;
        if (needP > 0) {
            const amount = roundAmount(proteinFood, needP / proteinFood.p * 100);
            if (amount > 0) {
                proteinLine = { food: proteinFood, amount: amount, macro: foodMacro(proteinFood, amount), done: false };
            }
        }
    }

    // Ghép lại theo thứ tự thực đơn: món đã ghi, carb nền, ức gà, rồi các món cố định
    const lines = logged.slice();
    if (baseLine) {
        lines.push(baseLine);
    }
    if (proteinLine) {
        lines.push(proteinLine);
    }
    for (const line of fixed) {
        lines.push(line);
    }

    // Tổng cả ngày = đã ăn + các món chưa ghi trong thực đơn
    let p = eaten.p;
    let f = eaten.f;
    let c = eaten.c;
    for (const line of lines) {
        if (!line.done) {
            p += line.macro.p;
            f += line.macro.f;
            c += line.macro.c;
        }
    }
    return { lines: lines, total: { p: p, f: f, c: c, kcal: kcalOf(p, f, c) } };
}

// Món đã ghi trong ngày rồi thì đánh dấu ✓ cho dễ nhìn
function menuLinesHtml(lines) {
    let html = '';

    for (const line of lines) {
        const option = { food: line.food, amount: line.amount, macro: line.macro };
        let mark     = '';
        if (line.done) {
            mark = '<span class="suggest-done">✓</span> ';
        }
        html += optionHtml(option, mark);
    }
    return html;
}

function baseButtonHtml(base, label) {
    let cls = 'small';
    if (suggestBase === base) {
        cls = 'small go';
    }
    return '<button class="' + cls + '" data-action="suggest-base" data-base="' + base + '">' + label + '</button>';
}

// Nội dung bên trong khung "Standard menu"
function standardMenuBodyHtml(day) {
    const settings = db.settings;
    const target   = { p: settings.targetP, f: settings.targetF, c: settings.targetC };
    const adapted  = adaptMenu(currentMenu(), day, target);
    const total    = adapted.total;

    return '<p class="muted">Whole day with this menu ≈ ' + Math.round(total.kcal) + ' kcal · P ' + Math.round(total.p)
         + ' · F ' + Math.round(total.f) + ' · C ' + Math.round(total.c)
         + '. Amounts are recalculated from what you have already eaten. Rice is raw weight. Tap Add on the foods you actually eat.</p>'
         + '<div class="suggest-buttons">'
         +     baseButtonHtml('gao', 'Rice')
         +     baseButtonHtml('khoai', 'Sweet potato')
         + '</div>'
         + menuLinesHtml(adapted.lines);
}

function standardMenuHtml(day, openByDefault) {
    let open = '';
    if (openByDefault || suggestMenuOpen) {
        open = ' open';
    }

    return '<details class="suggest-menu" id="suggest-menu-box"' + open + '>'
         +     '<summary class="suggest-title">Standard menu</summary>'
         +     standardMenuBodyHtml(day)
         + '</details>';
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
            html += sectionHtml('Fat (lowest priority)', Math.round(left.f) + ' g left, a small amount is enough',
                                buildOptions(SUGGEST_FAT, 'f', Math.min(left.f, SUGGEST_FAT_MAX), null),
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
        // Chưa ăn gì: chỉ hiện thực đơn chuẩn, mở sẵn
        box.innerHTML = '<b>Suggestions</b> <span class="muted">· nothing logged yet</span>'
                      + standardMenuHtml(day, true);
    }
    else {
        // Đã ăn dở: gợi ý phần còn thiếu, kèm thực đơn chuẩn (đóng sẵn) để xem lại
        box.innerHTML = fillGapHtml(day, total, target) + standardMenuHtml(day, false);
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

function setupSuggest() {
    const box = byId('today-suggest');

    box.addEventListener('click', function (event) {
        const button = event.target.closest('button');
        if (!button) {
            return;
        }

        if (button.dataset.action === 'suggest-add') {
            addSuggested(button.dataset.food, Number(button.dataset.amount));
        }
        else if (button.dataset.action === 'suggest-base') {
            suggestBase = button.dataset.base;
            renderSuggest();
        }
    });

    // Nhớ khung Standard menu do bạn mở hay đóng, để thêm món xong không bị đóng lại.
    // Lúc bấm summary thì trạng thái chưa đổi, nên giá trị mới là ngược lại với open hiện tại.
    box.addEventListener('click', function (event) {
        const summary = event.target.closest('summary');
        if (summary) {
            suggestMenuOpen = !summary.parentElement.open;
        }
    });
}
