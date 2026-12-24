// =====================================================================
// plan.js : kế hoạch vận động hôm nay và bù calo khi ăn lố trong tuần
//
// Cách hoạt động:
// - Ngày nào ăn vượt mục tiêu kcal quá PLAN_OVER_KCAL thì phần vượt thành "nợ" của tuần (Thứ 2 → Chủ nhật).
// - Nợ được trả dần vào các ngày SAU ngày ăn lố, mỗi ngày tối đa PLAN_MAX_PER_DAY kcal.
// - Mỗi ngày phần trả chia PLAN_FOOD_SHARE cho ăn bớt carb, phần còn lại cho vận động.
// - Vận động đã làm (cardio, tập tạ) được trừ vào phần phải đi thêm, còn lại quy ra số bước.
// - Các ngày đã qua được coi như đã làm đúng kế hoạch (app không biết bạn có làm hay không).
// =====================================================================

const PLAN_OVER_KCAL      = 300;      // ăn vượt mục tiêu quá số này mới tính là "lố"
const PLAN_MAX_PER_DAY    = 300;      // mỗi ngày bù tối đa bao nhiêu kcal
const PLAN_FOOD_SHARE     = 0.5;      // phần bù lấy từ ăn bớt carb (còn lại từ vận động)
const PLAN_DEFAULT_STEPS  = 10000;    // mục tiêu bước khi chưa đặt trong tab Activity
const PLAN_REMIND_HOUR    = 21;       // giờ nhắc đi bộ (Phím tắt iPhone cũng đặt giờ này)
const PLAN_STEP_ROUND     = 100;      // làm tròn số bước đề xuất
const PLAN_DEFAULT_KG     = 80;       // chưa có cân nặng thì dùng tạm số này
const STEP_KCAL_PER_KG    = 0.0004;   // kcal đốt thêm cho mỗi bước, mỗi kg cân nặng (ước lượng, sai số ±30%)
const LIFT_KCAL_PER_MIN   = 3;        // kcal đốt thêm cho mỗi phút tập tạ (ước lượng)
const PLAN_CARDIO_MET     = 6;        // cường độ cardio vừa, dùng để đổi sang số phút đề xuất

// MET của từng loại cardio (kcal đốt thêm = (MET - 1) × kg × giờ). Loại không có trong bảng dùng 6.
const CARDIO_MET = {
    'Chạy bộ':        9,
    'Máy chạy bộ':    8.5,
    'Đi bộ':          3.8,
    'Đạp xe':         7,
    'Xe đạp tại chỗ': 6,
    'Máy leo cầu thang (Stairmaster)': 8.8,
    'Elliptical':     5,
    'Máy chèo thuyền': 7,
    'Bơi':            7,
    'Nhảy dây':       11,
    'HIIT':           9,
    'Đá bóng':        8,
    'Cầu lông':       5.5,
    'Bóng rổ':        7,
    'Bóng chuyền':    4,
    'Tennis':         7,
    'Pickleball':     4.5,
    'Leo núi':        7,
    'Aerobic':        6.5,
    'Boxing':         8
};


// ---------- Tính toán ----------

// Cân nặng gần nhất tính đến ngày `dateText` (không có thì dùng số mặc định)
function planWeightKg(dateText) {
    const dates = Object.keys(db.days).sort();
    for (let i = dates.length - 1; i >= 0; i--) {
        if (dates[i] <= dateText && db.days[dates[i]].weight) {
            return db.days[dates[i]].weight;
        }
    }
    return PLAN_DEFAULT_KG;
}

function planBaseSteps() {
    if (db.settings.stepGoal > 0) {
        return db.settings.stepGoal;
    }
    return PLAN_DEFAULT_STEPS;
}

// Thứ 2 của tuần chứa `dateText`
function weekStartOf(dateText) {
    const weekday = stringToDate(dateText).getDay();   // 0 = Chủ nhật
    return addDays(dateText, -((weekday + 6) % 7));
}

// kcal cardio đã ghi trong ngày (chỉ phần đốt thêm so với nghỉ)
function cardioKcalOf(day, kg) {
    let kcal = 0;
    for (const item of day.cardio || []) {
        let met = CARDIO_MET[item.type];
        if (met === undefined) {
            met = PLAN_CARDIO_MET;
        }
        kcal += (met - 1) * kg * item.seconds / 3600;
    }
    return kcal;
}

// kcal tập tạ đã xong trong ngày (ước lượng theo số phút)
function liftKcalOf(day) {
    let kcal = 0;
    for (const session of day.sessions || []) {
        if (isDone(session)) {
            kcal += sessionDuration(session) / 60000 * LIFT_KCAL_PER_MIN;
        }
    }
    return kcal;
}

// Lịch bù của tuần chứa `dateText`.
// Trả về { days: [{ date, kcal, surplus, repay }], debtLeft } theo thứ tự Thứ 2 → Chủ nhật.
function weekCatchUp(dateText) {
    const baseTarget = kcalOf(db.settings.targetP, db.settings.targetF, db.settings.targetC);
    const start      = weekStartOf(dateText);
    const days       = [];
    let debt         = 0;

    for (let i = 0; i < 7; i++) {
        const date = addDays(start, i);
        const kcal = sumMacro(readDay(date).meals).kcal;

        // Trả nợ bằng phần nợ của các ngày TRƯỚC, rồi mới cộng nợ của chính ngày này
        const repay = Math.min(PLAN_MAX_PER_DAY, debt);
        debt -= repay;

        let surplus = 0;
        if (kcal - baseTarget > PLAN_OVER_KCAL) {
            surplus = kcal - baseTarget;
            debt   += surplus;
        }
        days.push({ date: date, kcal: kcal, surplus: surplus, repay: repay });
    }
    return { days: days, debtLeft: debt };
}

// Kế hoạch của 1 ngày: macro đã chỉnh, phần phải đi thêm, mục tiêu bước
function dayPlan(dateText) {
    const settings = db.settings;
    const day      = readDay(dateText);
    const week     = weekCatchUp(dateText);
    const kg       = planWeightKg(dateText);
    const kcalStep = STEP_KCAL_PER_KG * kg;

    let repay = 0;
    for (const item of week.days) {
        if (item.date === dateText) {
            repay = item.repay;
        }
    }

    const foodKcal = repay * PLAN_FOOD_SHARE;
    const moveKcal = repay - foodKcal;
    const carbCut  = Math.round(foodKcal / 4);

    // Vận động đã làm (cardio + tập tạ) được trừ vào phần phải đi thêm
    const cardioKcal = cardioKcalOf(day, kg);
    const liftKcal   = liftKcalOf(day);
    const needKcal   = Math.max(0, moveKcal - cardioKcal - liftKcal);

    let extraSteps = 0;
    if (needKcal > 0) {
        extraSteps = Math.ceil(needKcal / kcalStep / PLAN_STEP_ROUND) * PLAN_STEP_ROUND;
    }

    // Số phút cardio vừa tương đương, làm tròn lên 5 phút
    const kcalPerMin = (PLAN_CARDIO_MET - 1) * kg / 60;
    let extraMinutes = 0;
    if (needKcal > 0) {
        extraMinutes = Math.ceil(needKcal / kcalPerMin / 5) * 5;
    }

    const baseSteps = planBaseSteps();
    return {
        week:         week,
        repay:        repay,
        carbCut:      carbCut,
        moveKcal:     moveKcal,
        cardioKcal:   cardioKcal,
        liftKcal:     liftKcal,
        extraSteps:   extraSteps,
        extraMinutes: extraMinutes,
        baseSteps:    baseSteps,
        goalSteps:    baseSteps + extraSteps,
        targetP:      settings.targetP,
        targetF:      settings.targetF,
        targetC:      settings.targetC - carbCut
    };
}

// Macro mục tiêu của ngày sau khi đã trừ phần bù (dùng cho thanh macro và gợi ý món)
function todayTargets(dateText) {
    const plan = dayPlan(dateText);
    return { p: plan.targetP, f: plan.targetF, c: plan.targetC, carbCut: plan.carbCut };
}


// ---------- Hiển thị ----------

function numberText(value) {
    return Math.round(value).toLocaleString('en-US');
}

function weekdayLabel(dateText) {
    const names = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    return names[stringToDate(dateText).getDay()] + ' ' + shortDate(dateText);
}

function catchUpHtml(plan) {
    let html = '';

    if (plan.repay > 0) {
        html += '<p><b>Catch-up today: ' + Math.round(plan.repay) + ' kcal</b></p>'
              + '<div class="line"><span>Eat less</span><b>carb −' + plan.carbCut + ' g (target ' + plan.targetC + ' g)</b></div>';

        if (plan.extraSteps > 0) {
            html += '<div class="line"><span>Move more</span><b>+' + numberText(plan.extraSteps) + ' steps or ~' + plan.extraMinutes + ' min cardio</b></div>';
        }
        else {
            html += '<div class="line"><span>Move more</span><b>done ✓</b></div>';
        }

        if (plan.cardioKcal + plan.liftKcal > 0) {
            html += '<p class="muted">Already counted: ' + Math.round(plan.cardioKcal) + ' kcal cardio, '
                  + Math.round(plan.liftKcal) + ' kcal lifting.</p>';
        }
    }
    return html;
}

function weekLinesHtml(plan, dateText) {
    const days = plan.week.days;
    let over   = '';
    let repays = '';

    for (const item of days) {
        if (item.surplus > 0) {
            over += '<div class="line"><span>' + weekdayLabel(item.date) + ' over target</span><b>+' + numberText(item.surplus) + ' kcal</b></div>';
        }
        if (item.repay > 0) {
            let mark = '';
            if (item.date === dateText) {
                mark = ' (today)';
            }
            repays += weekdayLabel(item.date) + mark + ' ' + Math.round(item.repay) + ', ';
        }
    }

    if (over === '') {
        return '';
    }

    let html = '<details class="suggest-menu"><summary class="suggest-title">This week</summary>' + over;
    if (repays !== '') {
        html += '<p class="muted">Catch-up (kcal): ' + repays.slice(0, -2) + '.</p>';
    }
    if (plan.week.debtLeft > 1) {
        html += '<p class="muted">Not covered this week: ' + numberText(plan.week.debtLeft)
              + ' kcal (max ' + PLAN_MAX_PER_DAY + ' kcal/day).</p>';
    }
    return html + '</details>';
}

function renderPlan() {
    const day     = readDay(currentDate);
    const plan    = dayPlan(currentDate);
    const isToday = (currentDate === todayString());

    // Bước đã đi và còn thiếu
    let stepsDone = 0;
    if (day.steps !== undefined) {
        stepsDone = day.steps;
    }
    const left    = Math.max(0, plan.goalSteps - stepsDone);
    const percent = Math.min(100, stepsDone / plan.goalSteps * 100);

    let stepNote = numberText(left) + ' steps left';
    let css      = '';
    if (left === 0) {
        stepNote = 'goal reached ✓';
        css      = 'ok';
    }

    let html = '<b>Movement today</b>'
             + '<div class="bar-row ' + css + '">'
             +     '<div class="bar-text">'
             +         '<span><b>Steps</b> ' + numberText(stepsDone) + ' / ' + numberText(plan.goalSteps) + '</span>'
             +         '<span>' + stepNote + '</span>'
             +     '</div>'
             +     '<div class="bar"><div style="width:' + percent + '%"></div></div>'
             + '</div>';

    if (plan.extraSteps > 0) {
        html += '<p class="muted">Base goal ' + numberText(plan.baseSteps) + ' + ' + numberText(plan.extraSteps) + ' catch-up steps.</p>';
    }

    html += catchUpHtml(plan);

    // Hôm nay ăn lố: bù bắt đầu từ ngày mai
    const todayItem = plan.week.days.find(function (item) {
        return item.date === currentDate;
    });
    if (todayItem && todayItem.surplus > 0) {
        html += '<p class="muted">This day is ' + numberText(todayItem.surplus) + ' kcal over target. '
              + 'Catch-up starts the next day (max ' + PLAN_MAX_PER_DAY + ' kcal/day).</p>';
    }

    // Nhắc đi bộ
    if (isToday && left > 0) {
        if (new Date().getHours() >= PLAN_REMIND_HOUR) {
            html += '<p class="remind">It is late: you still need ' + numberText(left) + ' steps. Walk now so you can sleep on time.</p>';
        }
        else {
            html += '<p class="muted">Reminder at ' + PLAN_REMIND_HOUR + ':00 comes from the iPhone Shortcut.</p>';
        }
    }

    if (isToday) {
        html += '<button class="small" data-action="plan-paste">Paste steps</button>';
    }

    html += weekLinesHtml(plan, currentDate);
    byId('today-plan').innerHTML = html;
}


// ---------- Dán số bước từ Phím tắt ----------

// Lấy số đầu tiên trong văn bản: "8,123" hoặc "8.123 steps" → 8123
function stepsFromText(text) {
    const match = text.match(/\d[\d.,]*/);
    if (!match) {
        return null;
    }

    const value = Number(match[0].replace(/[.,]/g, ''));
    if (!isFinite(value) || value < 0 || value > 100000) {
        return null;
    }
    return value;
}

function savePastedSteps(value) {
    editDay(currentDate).steps = Math.round(value);
    saveDb();
    renderAll();
    showToast('Steps saved: ' + numberText(value));
}

function pasteSteps() {
    if (!navigator.clipboard || !navigator.clipboard.readText) {
        alert('This browser cannot read the clipboard. Enter the steps in the Activity tab.');
        return;
    }

    navigator.clipboard.readText().then(function (text) {
        const value = stepsFromText(text);
        if (value === null) {
            alert('The clipboard does not contain a step number. Run the Shortcut first.');
            return;
        }
        savePastedSteps(value);
    }).catch(function () {
        alert('Could not read the clipboard. Allow Paste, or enter the steps in the Activity tab.');
    });
}

function setupPlan() {
    byId('today-plan').addEventListener('click', function (event) {
        const button = event.target.closest('button');
        if (button && button.dataset.action === 'plan-paste') {
            pasteSteps();
        }
    });
}
