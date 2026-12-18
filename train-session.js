// =====================================================================
// train-session.js : màn hình 1 buổi tập (đang tập hoặc mở lại để sửa)
//
// Buổi đã tập (nằm trong ngày):
//   { id, name, workoutId, done,
//     exercises: [{ id, exId, name, kind, uni, repMin, repMax,
//                   sets: [{ kg, reps, rir, sec, repsL, rirL }] }] }
//   done = false : đang tập. done = true hoặc không có : đã hoàn thành.
//
// Sửa trong buổi tập (thêm, đổi, xoá, kéo thả) KHÔNG làm đổi buổi mẫu.
// =====================================================================

let openSessionId = null;    // buổi đang mở
let openItemId    = null;    // bài đang mở ô tuỳ chọn
let chartItemId   = null;    // bài đang xem biểu đồ
let openLastIds   = {};      // các bài đang mở khung "Last time" (id bài -> true)


// ---------- Tìm buổi tập ----------

function isDone(session) {
    return session.done !== false;
}

// Mọi buổi tập, từ cũ đến mới: [{ date, session }]
function allSessions() {
    const result = [];
    for (const date of Object.keys(db.days).sort()) {
        for (const session of db.days[date].sessions || []) {
            result.push({ date: date, session: session });
        }
    }
    return result;
}

// Tìm theo id: { date, session }. Không có thì trả về undefined.
function locateSession(sessionId) {
    return allSessions().find(function (one) {
        return one.session.id === sessionId;
    });
}

function findSession(sessionId) {
    const found = locateSession(sessionId);
    return found ? found.session : null;
}

function findSessionExercise(sessionId, itemId) {
    return findSession(sessionId).exercises.find(function (item) {
        return item.id === itemId;
    });
}

// Các lần tập TRƯỚC buổi "sessionId", từ cũ đến mới
function pastHistory(exId, kind, sessionId) {
    const found    = locateSession(sessionId);
    const sessions = db.days[found.date].sessions;
    const earlier  = sessions.slice(0, sessions.indexOf(found.session)).map(function (session) {
        return session.id;
    });

    return exerciseHistory(exId, kind).filter(function (item) {
        return item.date < found.date
            || (item.date === found.date && earlier.includes(item.sessionId));
    });
}

// Đếm set: { filled: đã ghi, total: tất cả }
function countSets(session) {
    const count = { filled: 0, total: 0 };

    for (const item of session.exercises) {
        for (const set of item.sets) {
            count.total += 1;
            if (isFilled(set, item.kind, isUni(item))) {
                count.filled += 1;
            }
        }
    }

    return count;
}


// ---------- Thêm, đổi bài ----------

function emptySet(kind) {
    return {
        kg:   kind === 'body' ? 0 : null,
        reps: null,
        rir:  null,
        sec:  null
    };
}

// Điền sẵn kg: lấy lần tập trước, chưa tập bao giờ thì lấy startKg (nếu có).
// Reps, RIR, giây để trống.
function prefillKg(sessionId, item, startKg) {
    const history  = pastHistory(item.exId, item.kind, sessionId);
    const previous = history[history.length - 1];

    for (let i = 0; i < item.sets.length; i++) {
        if (previous) {
            // Lần này nhiều set hơn lần trước thì lấy set cuối
            item.sets[i].kg = previous.sets[Math.min(i, previous.sets.length - 1)].kg;
        }
        else if (hasNumber(startKg)) {
            item.sets[i].kg = startKg;
        }
    }
}

function addExerciseToSession(session, exId, setCount, repMin, repMax, startKg) {
    const exercise = findExercise(exId);
    const item     = {
        id:     newId(),
        exId:   exId,
        name:   exercise.name,
        kind:   exercise.kind,
        uni:    Boolean(exercise.uni),
        repMin: repMin,
        repMax: repMax,
        sets:   []
    };

    for (let i = 0; i < setCount; i++) {
        item.sets.push(emptySet(exercise.kind));
    }
    prefillKg(session.id, item, startKg);

    session.exercises.push(item);
}

// Đổi 1 bài trong buổi tập sang bài khác
function replaceExercise(sessionId, itemId, exId) {
    const item     = findSessionExercise(sessionId, itemId);
    const exercise = findExercise(exId);
    const sameKind = item.kind === exercise.kind;
    const typed    = item.sets.some(function (set) {
        return set.reps > 0 || set.repsL > 0 || set.sec > 0;
    });

    item.exId = exId;
    item.name = exercise.name;
    item.kind = exercise.kind;
    item.uni  = Boolean(exercise.uni);

    if (!sameKind) {
        Object.assign(item, defaultReps(exercise.kind));
        item.sets = item.sets.map(function () {
            return emptySet(exercise.kind);
        });
    }
    if (!sameKind || !typed) {
        prefillKg(sessionId, item, null);     // đã gõ reps thì giữ nguyên số đã gõ
    }
}


// ---------- Mở, bắt đầu, hoàn thành ----------

function openSession(sessionId) {
    trainView     = 'session';
    openSessionId = sessionId;
    openItemId    = null;
    chartItemId   = null;
    renderTrain();
    window.scrollTo(0, 0);
}

// Bấm "Tập". workoutId = '' là buổi trống.
function startSession(workoutId) {
    // Buổi này đang tập dở trong ngày thì mở lại, không tạo thêm
    const unfinished = (readDay(currentDate).sessions || []).find(function (session) {
        return !isDone(session) && session.workoutId === workoutId;
    });
    if (unfinished) {
        openSession(unfinished.id);
        return;
    }

    const workout = findWorkout(workoutId);
    const day     = editDay(currentDate);
    if (!day.sessions) {
        day.sessions = [];
    }

    const session = {
        id:        newId(),
        name:      workout ? workout.name : 'Buổi tập',
        workoutId: workoutId,
        done:      false,
        startedAt: Date.now(),
        exercises: []
    };
    day.sessions.push(session);

    if (workout) {
        for (const item of workout.items) {
            if (findExercise(item.exId)) {
                addExerciseToSession(session, item.exId, item.sets, item.repMin, item.repMax, item.kg);
            }
        }
    }

    saveDb();
    renderAll();
    openSession(session.id);
}

function removeSession(sessionId) {
    const day    = db.days[locateSession(sessionId).date];
    day.sessions = day.sessions.filter(function (session) {
        return session.id !== sessionId;
    });
}

// Bấm "Hoàn thành" (hoặc "Xong" khi sửa buổi cũ): bỏ các set trống
function finishSession() {
    const session = findSession(openSessionId);
    const count   = countSets(session);
    const empty   = count.total - count.filled;

    if (count.filled === 0) {
        if (!confirm('No sets logged. Delete this workout?')) {
            return;
        }
        removeSession(session.id);
    }
    else {
        if (empty > 0 && !confirm(empty + ' set(s) are missing kg / reps. Drop them and save the workout?')) {
            return;
        }
        for (const item of session.exercises) {
            item.sets = item.sets.filter(function (set) {
                return isFilled(set, item.kind, isUni(item));
            });
        }
        session.exercises = session.exercises.filter(function (item) {
            return item.sets.length > 0;
        });
        if (!session.done) {
            session.endedAt = Date.now();
        }
        session.done = true;
        showToast('Workout saved: ' + session.name);
    }

    saveDb();
    closeToList();
}


// ---------- Vẽ ----------

function targetText(item) {
    // Buổi cũ chưa ghi mục tiêu thì dùng 4 - 10 reps
    if (!item.repMin && !item.repMax && item.kind !== 'time') {
        item = Object.assign({}, item, defaultReps(item.kind));
    }
    if (!item.repMin && !item.repMax) {
        return '';
    }
    const unit = item.kind === 'time' ? 'sec' : 'rep';
    let range  = item.repMin || item.repMax;
    if (item.repMin && item.repMax && item.repMin !== item.repMax) {
        range = item.repMin + '–' + item.repMax;
    }
    return 'Target: ' + range + ' ' + unit;
}

// Khoảng reps mục tiêu của 1 bài: { min, max }. Bài tính giây thì không có (null).
function repRange(item) {
    let min = item.repMin;
    let max = item.repMax;

    if (!min && !max && item.kind !== 'time') {
        min = DEFAULT_REP_MIN;
        max = DEFAULT_REP_MAX;
    }
    if (!min && !max) {
        return null;
    }
    return { min: min || max, max: max || min };
}

// Tên màu của 1 ô: 'tone-good' đúng vùng, 'tone-high' dư sức, 'tone-low' quá nặng, '' là không tô
function toneOf(item, field, value) {
    if (!hasNumber(value)) {
        return '';
    }

    if (field === 'rir' || field === 'rirL') {
        return value <= RIR_GOOD_MAX ? 'tone-good' : 'tone-high';
    }

    const range = repRange(item);
    if (!range || !(value > 0)) {
        return '';
    }
    if (value < range.min) {
        return 'tone-low';
    }
    if (value > range.max) {
        return 'tone-high';
    }
    return 'tone-good';
}

function setInputHtml(ids, item, index, field, label) {
    let value = item.sets[index][field];
    if (!hasNumber(value)) {
        value = '';
    }
    let tone = '';
    if (field !== 'kg' && field !== 'sec') {
        tone = toneOf(item, field, item.sets[index][field]);
    }
    return '<input class="' + tone + '" inputmode="decimal" aria-label="' + label + '" placeholder="' + label + '" ' + ids
         + ' data-set="' + index + '" data-field="' + field + '" value="' + value + '">';
}

// Các dòng của 1 set: [≡] Tên bài | Kg | Reps | RIR
// Bài từng bên: dòng đầu ghi kg, bên dưới là dòng Phải và dòng Trái.
// Bài có từ 2 set trở lên: tên bài ghi 1 lần ở dòng tiêu đề (titleRowHtml),
// bên dưới mỗi set là 1 dòng "Set 1", "Set 2"... chỉ có ô nhập.
function setRowHtml(item, index, ids) {
    const grouped = item.sets.length > 1;
    let handle    = '<span></span>';
    let css       = 'set-row extra';
    if (index === 0 && !grouped) {
        handle = '<span class="drag-handle" aria-label="Hold to drag">≡</span>';
        css    = 'set-row';
    }

    let label = '<button class="name" data-action="open-item" ' + ids + '>' + escapeHtml(itemName(item)) + '</button>';
    if (grouped) {
        label = '<span class="muted set-label">Set ' + (index + 1) + '</span>';
    }

    const weightLabel = item.kind === 'body' ? '+kg' : 'kg';
    let cells         = '';

    if (item.sets.length === 0) {
        cells = '<span class="muted">no sets yet</span>';
    }
    else if (item.kind === 'time') {
        cells = '<span class="muted center">—</span>'
              + setInputHtml(ids, item, index, 'sec', 'sec')
              + '<span></span>';
    }
    else if (isUni(item)) {
        cells = setInputHtml(ids, item, index, 'kg', weightLabel)
              + '<span></span><span></span>';
    }
    else {
        cells = setInputHtml(ids, item, index, 'kg',   weightLabel)
              + setInputHtml(ids, item, index, 'reps', 'reps')
              + setInputHtml(ids, item, index, 'rir',  'RIR');
    }

    let html = '<div class="' + css + '">'
             +     handle
             +     label
             +     cells
             + '</div>';

    if (isUni(item) && item.sets.length > 0) {
        html += sideRowHtml(item, index, ids, 'Right', 'reps',  'rir')
             +  sideRowHtml(item, index, ids, 'Left', 'repsL', 'rirL');
    }

    return html;
}

// Dòng tiêu đề của bài có nhiều set: [≡] Tên bài (bấm để mở bảng sửa)
function titleRowHtml(item, ids) {
    return '<div class="set-row title">'
         +     '<span class="drag-handle" aria-label="Hold to drag">≡</span>'
         +     '<button class="name" data-action="open-item" ' + ids + '>' + escapeHtml(itemName(item)) + '</button>'
         + '</div>';
}

function sideRowHtml(item, index, ids, side, repsField, rirField) {
    return '<div class="set-row side extra">'
         +     '<span></span>'
         +     '<span class="muted">' + side + '</span>'
         +     '<span></span>'
         +     setInputHtml(ids, item, index, repsField, 'reps')
         +     setInputHtml(ids, item, index, rirField,  'RIR')
         + '</div>';
}

// Ảnh động tác minh hoạ của 1 bài (2 khung tự đổi qua lại). Bài đã đổi tên so với tên gốc thì không có.
function moveInfoFor(item) {
    const key = MOVE_NAMES[itemName(item)];
    return key ? { name: key, info: MOVE_INFO[key] } : null;
}

// Ảnh động tác: có file anim thì dùng 1 ảnh động, không thì 2 ảnh đổi qua lại
function moveImagesHtml(info) {
    if (info.anim) {
        return '<img class="mv-anim" src="' + info.anim + '" alt="" loading="lazy">';
    }
    return '<img class="mv-a" src="' + info.files[0] + '" alt="" loading="lazy">'
         + '<img class="mv-b" src="' + info.files[1] + '" alt="" loading="lazy">';
}

function moveThumbHtml(item) {
    const move = moveInfoFor(item);
    if (!move) {
        return '';
    }
    return '<button class="move-thumb" data-action="show-move" data-move="' + escapeHtml(move.name) + '" aria-label="Show movement">'
         +     moveImagesHtml(move.info)
         + '</button>';
}

// Cửa sổ xem động tác lớn: ảnh đổi qua lại, cơ chính và các bước
function showMove(name) {
    const info = MOVE_INFO[name];
    if (!info) {
        return;
    }
    let steps = '';
    for (const step of info.steps) {
        steps += '<li>' + escapeHtml(step) + '</li>';
    }
    const box = document.createElement('div');
    box.className = 'move-modal';
    box.innerHTML = '<div class="move-card">'
        +     '<div class="move-big">'
        +         moveImagesHtml(info)
        +     '</div>'
        +     '<h3>' + escapeHtml(name) + '</h3>'
        +     '<p class="muted">Reference movement (the closest standard exercise). Muscles: ' + escapeHtml(info.muscles.join(', ')) + '</p>'
        +     '<ol>' + steps + '</ol>'
        +     '<button class="small">Close</button>'
        + '</div>';
    box.addEventListener('click', function (event) {
        if (event.target === box || event.target.tagName === 'BUTTON') {
            box.remove();
        }
    });
    document.body.appendChild(box);
}

// Mục tiêu rep + nút "Last time". Bấm nút thì mở khung xem lần tập trước của bài này
// (từng set), kèm vài lần gần hơn bên dưới.
function historyHtml(session, item, ids) {
    const history = pastHistory(item.exId, item.kind, session.id);
    const isOpen  = openLastIds[item.id] === true;
    let html      = '<div class="history-bar extra">'
                  +     moveThumbHtml(item)
                  +     '<span class="muted bar-text">' + targetText(item) + '</span>'
                  +     '<button class="small last-btn' + (isOpen ? ' active' : '') + '" data-action="toggle-last" ' + ids + '>'
                  +         'Last time ' + (isOpen ? '▴' : '▾')
                  +     '</button>'
                  + '</div>';

    if (!isOpen) {
        return html;
    }

    html += '<div class="last-card extra">';
    if (history.length === 0) {
        html += '<div class="muted">No previous session for this exercise.</div>';
    }
    else {
        const last = history[history.length - 1];
        html += '<div class="last-head"><b>Last session</b> · ' + dateLabel(last.date) + '</div>';
        for (let i = 0; i < last.sets.length; i++) {
            html += '<div class="last-set"><span class="muted">Set ' + (i + 1) + '</span>'
                 +  '<span>' + setText(last.sets[i], item.kind) + '</span></div>';
        }

        const earlier = history.slice(0, -1).slice(-(HISTORY_COUNT - 1));
        if (earlier.length > 0) {
            html += '<div class="last-head earlier"><b>Earlier</b></div>';
        }
        for (const past of earlier.reverse()) {
            html += '<div class="last-earlier"><b>' + dateLabel(past.date) + '</b> '
                 +  past.sets.map(function (set) {
                        return setText(set, item.kind);
                    }).join(' · ')
                 +  '</div>';
        }
    }
    html += '</div>';

    return html;
}

// Ô tuỳ chọn, mở ra khi bấm vào tên bài
function itemPanelHtml(item, ids) {
    let html = '<button class="small" data-action="add-set" ' + ids + '>+ Add set</button>';

    if (item.sets.length > 1) {
        for (let i = 0; i < item.sets.length; i++) {
            html += '<button class="small danger" data-action="delete-set" data-set="' + i + '" ' + ids + '>'
                 +  'Delete set ' + (i + 1) + '</button>';
        }
    }

    const chartCss = chartItemId === item.id ? 'small active' : 'small';
    html += '<button class="' + chartCss + '" data-action="toggle-chart" ' + ids + '>Chart</button>';

    html += '<button class="small danger" data-action="delete-item" ' + ids + '>Delete exercise</button>';

    if (item.kind !== 'time') {
        html += '<label class="check"><input type="checkbox" data-uni="1" ' + ids + (item.uni ? ' checked' : '') + '>'
             +  'Per side (right / left)</label>';
    }

    html += pickerHtml('Rename / swap exercise (this workout only)', 'data-target="replace" ' + ids);

    if (chartItemId === item.id) {
        html += '<div class="panel-chart">' + progressHtml(item.exId, item.kind) + '</div>';
    }

    return '<div class="panel extra">' + html + '</div>';
}

function sessionExerciseHtml(session, item) {
    const ids = 'data-session="' + session.id + '" data-item="' + item.id + '"';
    let rows  = '';

    if (item.sets.length > 1) {
        rows += titleRowHtml(item, ids);
    }

    for (let i = 0; i < Math.max(1, item.sets.length); i++) {
        rows += setRowHtml(item, i, ids);
    }

    let panel = '';
    if (openItemId === item.id) {
        panel = itemPanelHtml(item, ids);
    }

    return '<div class="drag-block exercise" data-key="' + item.id + '">'
         +     rows
         +     panel
         +     historyHtml(session, item, ids)
         + '</div>';
}

// Đồng hồ (buổi đang tập) hoặc thời lượng (buổi đã xong)
function timerHtml(session) {
    if (!session.startedAt) {
        return '';
    }
    if (!isDone(session)) {
        return '<div class="timer" id="session-timer" data-session="' + session.id + '">'
             + clockText(Date.now() - session.startedAt) + '</div>';
    }
    if (session.endedAt) {
        return '<div class="timer done">Duration ' + durationText(sessionDuration(session)) + '</div>';
    }
    return '';
}

function renderSession() {
    if (trainView !== 'session') {
        byId('train-session').innerHTML = '';
        return;
    }

    const found   = locateSession(openSessionId);
    const session = found.session;
    const state   = isDone(session) ? 'completed' : 'in progress';
    const finish  = isDone(session) ? 'Done' : 'Finish';

    let html = '<button class="back" data-action="back">‹ Back</button>'
             + '<div class="card">'
             +     '<div class="item-top">'
             +         '<h2>' + escapeHtml(session.name) + '</h2>'
             +         '<button class="small danger" data-action="delete-session">Delete workout</button>'
             +     '</div>'
             +     timerHtml(session)
             +     '<p class="muted">Date ' + dateLabel(found.date) + ' · ' + state + '.<br>'
             +         'Tap an exercise name to edit. Hold ≡ and drag to reorder.</p>'
             +     '<div class="set-row head muted"><span></span><span>Exercise</span><span>Kg</span><span>Reps</span><span>RIR</span></div>'
             +     '<div class="drag-list" data-type="session" data-session="' + session.id + '">';

    for (const item of session.exercises) {
        html += sessionExerciseHtml(session, item);
    }

    html +=     '</div>'
         +      '<div class="exercise">'
         +          pickerHtml('Add exercise to this workout', 'data-target="add" data-session="' + session.id + '"')
         +      '</div>'
         +  '</div>'
         +  '<button class="primary" data-action="finish">' + finish + '</button>';

    byId('train-session').innerHTML = html;
    scrollChartsToEnd();
}


// ---------- Sự kiện ----------

function handleSessionClick(button) {
    const action = button.dataset.action;
    const itemId = button.dataset.item;

    if (action === 'back') {
        closeToList();
        return;
    }
    if (action === 'finish') {
        finishSession();
        return;
    }
    if (action === 'open-item') {
        openItemId  = (openItemId === itemId) ? null : itemId;
        chartItemId = null;
        renderSession();
        return;
    }
    if (action === 'toggle-chart') {
        chartItemId = (chartItemId === itemId) ? null : itemId;
        renderSession();
        return;
    }
    if (action === 'show-move') {
        showMove(button.dataset.move);
        return;
    }
    if (action === 'toggle-last') {
        openLastIds[itemId] = openLastIds[itemId] !== true;
        renderSession();
        return;
    }

    const session = findSession(openSessionId);

    if (action === 'delete-session') {
        if (!confirm('Delete this whole workout?')) {
            return;
        }
        removeSession(session.id);
        saveDb();
        closeToList();
        return;
    }
    else if (action === 'delete-item') {
        if (!confirm('Remove this exercise from the workout?')) {
            return;
        }
        session.exercises = session.exercises.filter(function (item) {
            return item.id !== itemId;
        });
    }
    else if (action === 'add-set') {
        const item = findSessionExercise(session.id, itemId);
        const last = item.sets[item.sets.length - 1];
        const set  = emptySet(item.kind);
        if (last) {
            set.kg = last.kg;
        }
        item.sets.push(set);
    }
    else if (action === 'delete-set') {
        findSessionExercise(session.id, itemId).sets.splice(Number(button.dataset.set), 1);
    }

    saveDb();
    renderAll();
}

// Ô đánh dấu "Tập từng bên" trong 1 bài
function handleUniChange(checkbox) {
    const item = findSessionExercise(openSessionId, checkbox.dataset.item);

    item.uni = checkbox.checked;
    setExerciseUni(item.exId, checkbox.checked);

    saveDb();
    renderAll();
}

// Lưu ngay khi đang gõ. Không vẽ lại bảng để bàn phím không bị đóng.
function handleSetInput(input) {
    const data = input.dataset;
    const item = findSessionExercise(data.session, data.item);

    const value = parseNumber(input.value);
    item.sets[Number(data.set)][data.field] = value;

    // Đổi màu ô vừa gõ (không vẽ lại bảng để bàn phím không bị đóng)
    input.classList.remove('tone-good', 'tone-high', 'tone-low');
    if (data.field !== 'kg' && data.field !== 'sec' && toneOf(item, data.field, value) !== '') {
        input.classList.add(toneOf(item, data.field, value));
    }

    saveDb();
    renderToday();

    if (chartItemId === item.id) {
        document.querySelector('.panel-chart').innerHTML = progressHtml(item.exId, item.kind);
        scrollChartsToEnd();
    }
}
