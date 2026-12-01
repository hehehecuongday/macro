// =====================================================================
// tab-train.js : tab "Tập"
//
// Bài tập   : { id, name, group, kind }                      (db.exercises)
// Buổi mẫu  : { id, name, items: [{ exId, sets, kg, repMin, repMax }] }  (db.workouts)
//             kg chỉ dùng khi bài đó chưa tập lần nào
// Buổi đã tập (nằm trong ngày):
//   { id, name, exercises: [{ id, exId, name, kind, repMin, repMax,
//                             sets: [{ kg, reps, rir, sec }] }] }
//
// Sửa buổi đã tập (thêm, đổi, xoá, kéo thả) KHÔNG làm đổi buổi mẫu.
// =====================================================================

const HISTORY_COUNT = 3;    // số buổi gần nhất hiện dưới mỗi bài
const SUGGEST_COUNT = 8;    // số bài gợi ý tối đa khi gõ tên

let templateDraft     = { id: null, name: '', items: [] };   // buổi mẫu đang soạn
let editingExerciseId = null;                                // bài đang sửa trong danh sách
let openItemId        = null;                                // bài đang mở ô tuỳ chọn


// ---------- Hàm dùng chung ----------

function findExercise(exId) {
    return db.exercises.find(function (exercise) {
        return exercise.id === exId;
    });
}

// Tên hiển thị: ưu tiên tên trong danh sách bài (đổi tên ở đó thì đổi mọi nơi)
function itemName(item) {
    const exercise = findExercise(item.exId);
    return exercise ? exercise.name : item.name;
}

// Set đã ghi đủ số liệu chưa
function isFilled(set, kind) {
    if (kind === 'time') {
        return set.sec > 0;
    }
    if (kind === 'body') {
        return set.reps > 0;
    }
    return set.kg !== null && set.reps > 0;
}

function setText(set, kind) {
    if (kind === 'time') {
        return set.sec + ' giây';
    }

    let text = set.kg + 'kg × ' + set.reps;
    if (kind === 'body') {
        if (set.kg > 0) {
            text = '+' + set.kg + 'kg × ' + set.reps;
        }
        else {
            text = set.reps + ' rep';
        }
    }
    if (set.rir !== null) {
        text += ' (RIR ' + set.rir + ')';
    }
    return text;
}

// Mọi lần đã tập 1 bài, từ cũ đến mới: [{ date, sessionId, sets }]
function exerciseHistory(exId, kind) {
    const history = [];

    for (const date of Object.keys(db.days).sort()) {
        for (const session of db.days[date].sessions || []) {
            let sets = [];
            for (const exercise of session.exercises) {
                if (exercise.exId === exId && exercise.kind === kind) {
                    sets = sets.concat(exercise.sets.filter(function (set) {
                        return isFilled(set, kind);
                    }));
                }
            }
            if (sets.length > 0) {
                history.push({ date: date, sessionId: session.id, sets: sets });
            }
        }
    }

    return history;
}

// Các lần tập TRƯỚC buổi "sessionId" của ngày đang xem, từ cũ đến mới
function pastHistory(exId, kind, sessionId) {
    const sessions = readDay(currentDate).sessions || [];
    const position = sessions.findIndex(function (session) {
        return session.id === sessionId;
    });
    const earlierToday = sessions.slice(0, position).map(function (session) {
        return session.id;
    });

    return exerciseHistory(exId, kind).filter(function (item) {
        return item.date < currentDate
            || (item.date === currentDate && earlierToday.includes(item.sessionId));
    });
}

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
        else if (startKg !== null && startKg !== undefined) {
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

// Đổi 1 bài trong buổi đã tập sang bài khác
function replaceExercise(sessionId, itemId, exId) {
    const item     = findSessionExercise(sessionId, itemId);
    const exercise = findExercise(exId);
    const sameKind = item.kind === exercise.kind;
    const typed    = item.sets.some(function (set) {
        return set.reps > 0 || set.sec > 0;
    });

    item.exId = exId;
    item.name = exercise.name;
    item.kind = exercise.kind;

    if (!sameKind) {
        item.sets = item.sets.map(function () {
            return emptySet(exercise.kind);
        });
    }
    if (!sameKind || !typed) {
        prefillKg(sessionId, item, null);     // đã gõ reps thì giữ nguyên số đã gõ
    }
}


// ---------- Ô gõ tên để chọn hoặc tạo bài ----------
//
// <div class="picker" data-target="add | replace | template">
//     <input class="pick-input">
//     <div class="suggest"></div>
// </div>

function suggestionsHtml(query) {
    if (query.trim() === '') {
        return '';
    }

    const plain   = plainText(query);
    const matches = db.exercises.filter(function (exercise) {
        return matchSearch(exercise.name, query);
    });

    // Tên bắt đầu bằng chữ đã gõ thì xếp lên đầu
    matches.sort(function (a, b) {
        return Number(plainText(b.name).startsWith(plain)) - Number(plainText(a.name).startsWith(plain));
    });

    let html = '';
    for (const exercise of matches.slice(0, SUGGEST_COUNT)) {
        html += '<button class="small" data-pick="' + exercise.id + '">' + escapeHtml(exercise.name) + '</button>';
    }

    const exact = db.exercises.some(function (exercise) {
        return plainText(exercise.name) === plain;
    });
    if (!exact) {
        html += '<button class="small create" data-pick="">+ Tạo bài mới: ' + escapeHtml(query.trim()) + '</button>';
    }

    return html;
}

function pickerHtml(label, attributes) {
    return '<div class="picker" ' + attributes + '>'
         +     '<label>' + label
         +         '<input type="search" class="pick-input" placeholder="gõ tên bài">'
         +     '</label>'
         +     '<div class="suggest"></div>'
         + '</div>';
}

function createExercise(name) {
    const exercise = { id: newId(), name: name, group: 'khac', kind: 'weight' };
    db.exercises.push(exercise);
    showToast('Đã tạo bài mới');
    return exercise.id;
}

// Bấm vào 1 gợi ý
function handlePick(button) {
    const picker = button.closest('.picker');
    const input  = picker.querySelector('.pick-input');
    const target = picker.dataset.target;
    let exId     = button.dataset.pick;

    if (exId === '') {
        exId = createExercise(input.value.trim());
    }

    if (target === 'template') {
        templateDraft.items.push({ exId: exId, sets: 1, kg: null, repMin: null, repMax: null });
        input.value                                  = '';
        picker.querySelector('.suggest').innerHTML   = '';
    }
    else if (target === 'add') {
        addExerciseToSession(findSession(picker.dataset.session), exId, 1, null, null, null);
    }
    else if (target === 'replace') {
        replaceExercise(picker.dataset.session, picker.dataset.item, exId);
        openItemId = null;
    }

    saveDb();
    renderAll();
}


// ---------- Buổi tập trong ngày ----------

function startSession() {
    const templateId = byId('session-template').value;
    const template   = db.workouts.find(function (workout) {
        return workout.id === templateId;
    });

    const day = editDay(currentDate);
    if (!day.sessions) {
        day.sessions = [];
    }

    const session = {
        id:        newId(),
        name:      template ? template.name : 'Buổi tập',
        exercises: []
    };
    day.sessions.push(session);

    if (template) {
        for (const item of template.items) {
            if (findExercise(item.exId)) {
                addExerciseToSession(session, item.exId, item.sets, item.repMin, item.repMax, item.kg);
            }
        }
    }

    saveDb();
    renderAll();
}

function findSession(sessionId) {
    return (readDay(currentDate).sessions || []).find(function (session) {
        return session.id === sessionId;
    });
}

function findSessionExercise(sessionId, itemId) {
    return findSession(sessionId).exercises.find(function (item) {
        return item.id === itemId;
    });
}

function targetText(item) {
    if (!item.repMin && !item.repMax) {
        return '';
    }
    const unit = item.kind === 'time' ? 'giây' : 'rep';
    let range  = item.repMin || item.repMax;
    if (item.repMin && item.repMax && item.repMin !== item.repMax) {
        range = item.repMin + '–' + item.repMax;
    }
    return 'Mục tiêu: ' + range + ' ' + unit;
}

function setInputHtml(ids, item, index, field, label) {
    let value = item.sets[index][field];
    if (value === null || value === undefined) {
        value = '';
    }
    return '<input inputmode="decimal" aria-label="' + label + '" placeholder="' + label + '" ' + ids
         + ' data-set="' + index + '" data-field="' + field + '" value="' + value + '">';
}

// 1 dòng của bảng: [≡] Tên bài | Kg | Reps | RIR
function setRowHtml(item, index, ids) {
    let handle = '<span></span>';
    let css    = 'set-row extra';
    if (index === 0) {
        handle = '<span class="drag-handle" aria-label="Giữ để kéo">≡</span>';
        css    = 'set-row';
    }

    let label = escapeHtml(itemName(item));
    if (item.sets.length > 1) {
        label += ' <span class="muted">' + (index + 1) + '</span>';
    }

    let cells = '';
    if (item.sets.length === 0) {
        cells = '<span class="muted">chưa có set</span>';
    }
    else if (item.kind === 'time') {
        cells = '<span class="muted center">—</span>'
              + setInputHtml(ids, item, index, 'sec', 'giây')
              + '<span></span>';
    }
    else {
        const weightLabel = item.kind === 'body' ? '+kg' : 'kg';
        cells = setInputHtml(ids, item, index, 'kg',   weightLabel)
              + setInputHtml(ids, item, index, 'reps', 'reps')
              + setInputHtml(ids, item, index, 'rir',  'RIR');
    }

    return '<div class="' + css + '">'
         +     handle
         +     '<button class="name" data-action="open-item" ' + ids + '>' + label + '</button>'
         +     cells
         + '</div>';
}

// Mục tiêu và mấy buổi gần nhất
function historyHtml(session, item) {
    const history = pastHistory(item.exId, item.kind, session.id).slice(-HISTORY_COUNT);
    let html      = '';

    if (targetText(item) !== '') {
        html += '<div>' + targetText(item) + '</div>';
    }
    if (history.length === 0) {
        html += '<div>Chưa có lần tập trước</div>';
    }
    for (const past of history) {
        html += '<div><b>' + shortDate(past.date) + '</b> '
             +  past.sets.map(function (set) {
                    return setText(set, item.kind);
                }).join(' · ')
             +  '</div>';
    }

    return '<div class="history extra">' + html + '</div>';
}

// Ô tuỳ chọn, mở ra khi bấm vào tên bài
function itemPanelHtml(item, ids) {
    let html = '<button class="small" data-action="add-set" ' + ids + '>+ Thêm set</button>';

    if (item.sets.length > 1) {
        for (let i = 0; i < item.sets.length; i++) {
            html += '<button class="small danger" data-action="delete-set" data-set="' + i + '" ' + ids + '>'
                 +  'Xoá set ' + (i + 1) + '</button>';
        }
    }

    html += '<button class="small" data-action="progress" '           + ids + '>Biểu đồ</button>'
         +  '<button class="small danger" data-action="delete-item" ' + ids + '>Xoá bài</button>'
         +  pickerHtml('Đổi tên / đổi bài (chỉ buổi này)', 'data-target="replace" ' + ids);

    return '<div class="panel extra">' + html + '</div>';
}

function sessionExerciseHtml(session, item) {
    const ids = 'data-session="' + session.id + '" data-item="' + item.id + '"';
    let rows  = '';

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
         +     historyHtml(session, item)
         + '</div>';
}

function renderSessions() {
    const sessions = readDay(currentDate).sessions || [];
    let html       = '';

    for (const session of sessions) {
        html += '<div class="card">'
             +      '<div class="item-top">'
             +          '<h2>' + escapeHtml(session.name) + '</h2>'
             +          '<button class="small danger" data-action="delete-session" data-session="' + session.id + '">Xoá buổi</button>'
             +      '</div>'
             +      '<p class="muted">Bấm tên bài để sửa. Giữ ≡ rồi kéo để đổi thứ tự.</p>'
             +      '<div class="set-row head muted"><span></span><span>Bài tập</span><span>Kg</span><span>Reps</span><span>RIR</span></div>'
             +      '<div class="drag-list" data-type="session" data-session="' + session.id + '">';

        for (const item of session.exercises) {
            html += sessionExerciseHtml(session, item);
        }

        html +=     '</div>'
             +      '<div class="exercise">'
             +          pickerHtml('Thêm bài vào buổi này', 'data-target="add" data-session="' + session.id + '"')
             +      '</div>'
             +  '</div>';
    }

    byId('session-list').innerHTML = html;
}

function handleSessionClick(button) {
    const action    = button.dataset.action;
    const sessionId = button.dataset.session;
    const itemId    = button.dataset.item;

    if (action === 'open-item') {
        openItemId = (openItemId === itemId) ? null : itemId;
        renderSessions();
        return;
    }
    if (action === 'progress') {
        openProgress(findSessionExercise(sessionId, itemId).exId);
        return;
    }

    const day = editDay(currentDate);

    if (action === 'delete-session') {
        if (!confirm('Xoá cả buổi tập này?')) {
            return;
        }
        day.sessions = day.sessions.filter(function (session) {
            return session.id !== sessionId;
        });
    }
    else if (action === 'delete-item') {
        if (!confirm('Xoá bài này khỏi buổi tập?')) {
            return;
        }
        const session     = findSession(sessionId);
        session.exercises = session.exercises.filter(function (item) {
            return item.id !== itemId;
        });
    }
    else if (action === 'add-set') {
        const item = findSessionExercise(sessionId, itemId);
        const last = item.sets[item.sets.length - 1];
        const set  = emptySet(item.kind);
        if (last) {
            set.kg = last.kg;
        }
        item.sets.push(set);
    }
    else if (action === 'delete-set') {
        findSessionExercise(sessionId, itemId).sets.splice(Number(button.dataset.set), 1);
    }

    saveDb();
    renderAll();
}

// Lưu ngay khi đang gõ. Không vẽ lại bảng để bàn phím không bị đóng.
function handleSetInput(input) {
    const data = input.dataset;
    const item = findSessionExercise(data.session, data.item);

    item.sets[Number(data.set)][data.field] = parseNumber(input.value);

    saveDb();
    renderToday();
    renderProgress();
}


// ---------- Buổi tập mẫu ----------

function renderTemplateSelect() {
    const select = byId('session-template');
    const chosen = select.value;
    let options  = '';

    for (const workout of db.workouts) {
        options += '<option value="' + workout.id + '">' + escapeHtml(workout.name) + '</option>';
    }
    options += '<option value="">Buổi trống (tự thêm bài)</option>';
    select.innerHTML = options;

    for (const option of select.options) {
        if (option.value === chosen) {
            select.value = chosen;
        }
    }
}

function renderTemplateList() {
    let html = '';

    for (const workout of db.workouts) {
        const names = workout.items.map(function (item) {
            const exercise = findExercise(item.exId);
            return exercise ? escapeHtml(exercise.name) + ' ×' + item.sets : '';
        }).filter(Boolean).join(', ');

        html += '<div class="item">'
             +      '<b>' + escapeHtml(workout.name) + '</b>'
             +      '<div class="muted">' + names + '</div>'
             +      '<div class="item-actions">'
             +          '<button class="small" data-action="edit-template" data-id="' + workout.id + '">Sửa</button>'
             +          '<button class="small danger" data-action="delete-template" data-id="' + workout.id + '">Xoá</button>'
             +      '</div>'
             +  '</div>';
    }

    byId('template-list').innerHTML = html;
}

function templateInputHtml(index, field, label) {
    let value = templateDraft.items[index][field];
    if (value === null || value === undefined) {
        value = '';
    }
    return '<label>' + label
         + '<input inputmode="decimal" data-index="' + index + '" data-field="' + field + '" value="' + value + '">'
         + '</label>';
}

function renderTemplateItems() {
    let html = '';

    for (let i = 0; i < templateDraft.items.length; i++) {
        const exercise = findExercise(templateDraft.items[i].exId);
        if (!exercise) {
            continue;
        }
        const unit = exercise.kind === 'time' ? 'Giây' : 'Rep';

        html += '<div class="drag-block exercise" data-key="' + i + '">'
             +      '<div class="item-top">'
             +          '<span class="drag-handle" aria-label="Giữ để kéo">≡</span>'
             +          '<b class="grow">' + escapeHtml(exercise.name) + '</b>'
             +          '<button class="small danger" data-action="remove-item" data-index="' + i + '">Bỏ</button>'
             +      '</div>'
             +      '<div class="template-row extra">'
             +          templateInputHtml(i, 'sets',   'Số set')
             +          templateInputHtml(i, 'kg',     'Kg')
             +          templateInputHtml(i, 'repMin', unit + ' từ')
             +          templateInputHtml(i, 'repMax', unit + ' đến')
             +      '</div>'
             +  '</div>';
    }

    byId('template-items').innerHTML = html;
}

// Hiển thị lại khung soạn buổi mẫu theo templateDraft
function showTemplateDraft() {
    const editing = templateDraft.id !== null;

    byId('template-name').value        = templateDraft.name;
    byId('template-title').textContent = editing ? 'Sửa buổi tập' : 'Tạo buổi mới';
    byId('template-cancel').hidden     = !editing;
    renderTemplateItems();
}

function clearTemplateDraft() {
    templateDraft = { id: null, name: '', items: [] };
    showTemplateDraft();
}

function saveTemplate() {
    const name = templateDraft.name.trim();

    if (name === '') {
        alert('Đặt tên cho buổi tập.');
        return;
    }
    if (templateDraft.items.length === 0) {
        alert('Thêm ít nhất 1 bài.');
        return;
    }
    for (const item of templateDraft.items) {
        if (!Number.isInteger(item.sets) || item.sets < 1 || item.sets > 20) {
            alert('Số set phải là số nguyên từ 1 đến 20.');
            return;
        }
    }

    const workout = {
        id:    templateDraft.id || newId(),
        name:  name,
        items: templateDraft.items
    };

    const index = db.workouts.findIndex(function (one) {
        return one.id === workout.id;
    });
    if (index >= 0) {
        db.workouts[index] = workout;
    }
    else {
        db.workouts.push(workout);
    }

    saveDb();
    clearTemplateDraft();
    renderAll();
    byId('session-template').value = workout.id;
    showToast('Đã lưu buổi ' + name);
}

function editTemplate(templateId) {
    const workout = db.workouts.find(function (one) {
        return one.id === templateId;
    });
    templateDraft = JSON.parse(JSON.stringify(workout));   // sửa trên bản chép
    showTemplateDraft();
    byId('template-title').scrollIntoView({ behavior: 'smooth' });
}

function deleteTemplate(templateId) {
    if (!confirm('Xoá buổi mẫu này? Các buổi đã tập vẫn giữ nguyên.')) {
        return;
    }
    db.workouts = db.workouts.filter(function (one) {
        return one.id !== templateId;
    });
    saveDb();
    clearTemplateDraft();
    renderAll();
}


// ---------- Tiến bộ ----------

// Vẽ biểu đồ đường. points = [{ date, values: [số, số] }]
// values[0] vẽ đường liền, values[1] (nếu có) vẽ đường đứt.
function lineChartHtml(points) {
    const width  = 340;
    const height = 180;
    const left   = 36;
    const right  = 8;
    const top    = 10;
    const bottom = 22;

    const days = points.map(function (point) {
        return Math.round((stringToDate(point.date) - stringToDate(points[0].date)) / 86400000);
    });
    const lastDay = days[days.length - 1];

    const all = [];
    for (const point of points) {
        all.push.apply(all, point.values);
    }
    const min = Math.max(0, Math.min.apply(null, all) - 1);
    const max = Math.max.apply(null, all) + 1;

    function x(i) {
        if (lastDay === 0) {
            return (left + width - right) / 2;
        }
        return left + days[i] / lastDay * (width - left - right);
    }

    function y(value) {
        return top + (max - value) / (max - min) * (height - top - bottom);
    }

    let svg = '<svg viewBox="0 0 ' + width + ' ' + height + '">';

    for (const value of [min, (min + max) / 2, max]) {
        svg += '<line class="grid" x1="' + left + '" x2="' + (width - right) + '" y1="' + y(value) + '" y2="' + y(value) + '"/>'
             + '<text x="0" y="' + (y(value) + 4) + '">' + round1(value) + '</text>';
    }

    for (let line = 0; line < points[0].values.length; line++) {
        let path = '';
        for (let i = 0; i < points.length; i++) {
            path += x(i) + ',' + y(points[i].values[line]) + ' ';
            svg  += '<circle cx="' + x(i) + '" cy="' + y(points[i].values[line]) + '" r="3"/>';
        }
        const css = line === 0 ? 'average' : 'second';
        svg += '<polyline class="' + css + '" points="' + path + '"/>';
    }

    svg += '<text x="' + left + '" y="' + (height - 4) + '">' + shortDate(points[0].date) + '</text>';
    if (lastDay > 0) {
        svg += '<text text-anchor="end" x="' + (width - right) + '" y="' + (height - 4) + '">'
             + shortDate(points[points.length - 1].date) + '</text>';
    }

    return svg + '</svg>';
}

// Công thức Epley, chỉ là ước tính
function estimate1rm(set) {
    if (set.reps === 1) {
        return set.kg;
    }
    return set.kg * (1 + set.reps / 30);
}

function maxOf(sets, valueOf) {
    return round1(Math.max.apply(null, sets.map(valueOf)));
}

// Gom các buổi cùng ngày thành 1 điểm
function historyByDate(history) {
    const result = [];
    for (const item of history) {
        const last = result[result.length - 1];
        if (last && last.date === item.date) {
            last.sets = last.sets.concat(item.sets);
        }
        else {
            result.push({ date: item.date, sets: item.sets });
        }
    }
    return result;
}

function chartBlock(title, history, valueFunctions) {
    const points = history.map(function (item) {
        return {
            date:   item.date,
            values: valueFunctions.map(function (valueOf) {
                return maxOf(item.sets, valueOf);
            })
        };
    });
    return '<p class="muted">' + title + '</p>' + lineChartHtml(points);
}

function renderProgress() {
    const select = byId('progress-exercise');
    const chosen = select.value;
    let options  = '';

    // Chỉ liệt kê những bài đã có số liệu
    for (const exercise of db.exercises) {
        if (exerciseHistory(exercise.id, exercise.kind).length > 0) {
            options += '<option value="' + exercise.id + '">' + escapeHtml(exercise.name) + '</option>';
        }
    }
    select.innerHTML = options;

    for (const option of select.options) {
        if (option.value === chosen) {
            select.value = chosen;
        }
    }

    const exercise = findExercise(select.value);
    if (!exercise) {
        byId('progress-view').innerHTML = '<p class="muted">Chưa có số liệu tập.</p>';
        return;
    }

    const history = historyByDate(exerciseHistory(exercise.id, exercise.kind));
    let html      = '';

    if (exercise.kind === 'weight') {
        html += chartBlock('Đường liền: tạ nặng nhất. Đường đứt: 1RM ước tính (kg).', history, [
            function (set) { return set.kg; },
            estimate1rm
        ]);
    }
    else if (exercise.kind === 'body') {
        html += chartBlock('Tạ đeo thêm nặng nhất (kg)', history, [function (set) { return set.kg || 0; }]);
        html += chartBlock('Số rep nhiều nhất',          history, [function (set) { return set.reps;    }]);
    }
    else {
        html += chartBlock('Thời gian lâu nhất (giây)',  history, [function (set) { return set.sec;     }]);
    }

    html += '<h3>Tất cả các lần</h3>';
    for (const item of history.slice().reverse()) {
        html += '<div class="line"><span>' + shortDate(item.date) + '</span><span>'
             +  item.sets.map(function (set) {
                    return setText(set, exercise.kind);
                }).join(', ')
             +  '</span></div>';
    }

    byId('progress-view').innerHTML = html;
}

// Mở phần biểu đồ của 1 bài (nút "Biểu đồ")
function openProgress(exId) {
    const exercise = findExercise(exId);
    if (!exercise || exerciseHistory(exId, exercise.kind).length === 0) {
        alert('Bài này chưa có số liệu để vẽ biểu đồ.');
        return;
    }
    renderProgress();
    byId('progress-exercise').value = exId;
    renderProgress();
    byId('progress-card').open = true;
    byId('progress-card').scrollIntoView({ behavior: 'smooth' });
}


// ---------- Danh sách bài tập ----------

function renderExerciseList() {
    const query = byId('exercise-search').value;
    let html    = '';

    for (const key in EXERCISE_GROUPS) {
        const list = db.exercises.filter(function (exercise) {
            return exercise.group === key && matchSearch(exercise.name, query);
        });

        if (list.length > 0) {
            html += '<h3>' + EXERCISE_GROUPS[key] + '</h3>';
        }

        for (const exercise of list) {
            html += '<div class="line"><span>' + escapeHtml(exercise.name) + '</span><span>'
                 +      '<button class="small" data-action="edit-exercise" data-id="' + exercise.id + '">Sửa</button> '
                 +      '<button class="small danger" data-action="delete-exercise" data-id="' + exercise.id + '">Xoá</button>'
                 +  '</span></div>';
        }
    }

    byId('exercise-list').innerHTML = html;
}

function clearExerciseForm() {
    editingExerciseId                 = null;
    byId('exercise-name').value       = '';
    byId('exercise-group').value      = 'khac';
    byId('exercise-kind').value       = 'weight';
    byId('exercise-save').textContent = 'Thêm bài';
    byId('exercise-cancel').hidden    = true;
}

function editExercise(exId) {
    const exercise                    = findExercise(exId);
    editingExerciseId                 = exId;
    byId('exercise-name').value       = exercise.name;
    byId('exercise-group').value      = exercise.group;
    byId('exercise-kind').value       = exercise.kind;
    byId('exercise-save').textContent = 'Lưu thay đổi';
    byId('exercise-cancel').hidden    = false;
    byId('exercise-form').scrollIntoView({ behavior: 'smooth' });
}

function saveExercise() {
    const name = byId('exercise-name').value.trim();
    if (name === '') {
        alert('Nhập tên bài.');
        return;
    }

    const values = {
        name:  name,
        group: byId('exercise-group').value,
        kind:  byId('exercise-kind').value
    };

    if (editingExerciseId) {
        Object.assign(findExercise(editingExerciseId), values);
    }
    else {
        db.exercises.push(Object.assign({ id: newId() }, values));
    }

    saveDb();
    clearExerciseForm();
    renderAll();
    showToast('Đã lưu bài tập');
}

function deleteExercise(exId) {
    const exercise = findExercise(exId);
    if (!confirm('Xoá "' + exercise.name + '"? Bài này cũng bị bỏ khỏi các buổi mẫu và biểu đồ. '
               + 'Các buổi đã tập vẫn giữ nguyên.')) {
        return;
    }

    db.exercises = db.exercises.filter(function (one) {
        return one.id !== exId;
    });

    for (const workout of db.workouts) {
        workout.items = workout.items.filter(function (item) {
            return item.exId !== exId;
        });
    }
    templateDraft.items = templateDraft.items.filter(function (item) {
        return item.exId !== exId;
    });

    saveDb();
    clearExerciseForm();
    showTemplateDraft();
    renderAll();
}


// ---------- Kéo thả đổi thứ tự ----------

function dropExercises(list, keys) {
    if (list.dataset.type === 'template') {
        templateDraft.items = keys.map(function (key) {
            return templateDraft.items[Number(key)];
        });
        renderTemplateItems();
    }
    else {
        const session     = findSession(list.dataset.session);
        session.exercises = keys.map(function (key) {
            return findSessionExercise(session.id, key);
        });
        saveDb();
        renderAll();
    }
}


// ---------- Vẽ và gắn sự kiện ----------

function renderTrain() {
    renderTemplateSelect();
    renderSessions();
    renderTemplateList();
    renderTemplateItems();
    renderProgress();
    renderExerciseList();
}

function setupTrain() {
    let groupOptions = '';
    for (const key in EXERCISE_GROUPS) {
        groupOptions += '<option value="' + key + '">' + EXERCISE_GROUPS[key] + '</option>';
    }
    byId('exercise-group').innerHTML = groupOptions;

    let kindOptions = '';
    for (const key in EXERCISE_KINDS) {
        kindOptions += '<option value="' + key + '">' + EXERCISE_KINDS[key] + '</option>';
    }
    byId('exercise-kind').innerHTML = kindOptions;

    byId('session-start').addEventListener('click', startSession);

    // Dùng chung cho cả tab: kéo thả, gõ tên bài, chọn gợi ý
    byId('tab-train').addEventListener('pointerdown', function (event) {
        startDrag(event, dropExercises);
    });

    byId('tab-train').addEventListener('input', function (event) {
        if (event.target.classList.contains('pick-input')) {
            const picker = event.target.closest('.picker');
            picker.querySelector('.suggest').innerHTML = suggestionsHtml(event.target.value);
        }
    });

    byId('tab-train').addEventListener('click', function (event) {
        const button = event.target.closest('button');
        if (button && button.dataset.pick !== undefined) {
            handlePick(button);
        }
    });

    byId('session-list').addEventListener('click', function (event) {
        const button = event.target.closest('button');
        if (button && button.dataset.action) {
            handleSessionClick(button);
        }
    });

    byId('session-list').addEventListener('input', function (event) {
        if (event.target.dataset.field) {
            handleSetInput(event.target);
        }
    });

    byId('template-name').addEventListener('input', function (event) {
        templateDraft.name = event.target.value;
    });
    byId('template-save').addEventListener('click', saveTemplate);
    byId('template-cancel').addEventListener('click', clearTemplateDraft);

    byId('template-items').addEventListener('input', function (event) {
        const data = event.target.dataset;
        templateDraft.items[Number(data.index)][data.field] = parseNumber(event.target.value);
    });

    byId('template-items').addEventListener('click', function (event) {
        if (event.target.dataset.action === 'remove-item') {
            templateDraft.items.splice(Number(event.target.dataset.index), 1);
            renderTemplateItems();
        }
    });

    byId('template-list').addEventListener('click', function (event) {
        const action = event.target.dataset.action;
        const id     = event.target.dataset.id;

        if (action === 'edit-template') {
            editTemplate(id);
        }
        else if (action === 'delete-template') {
            deleteTemplate(id);
        }
    });

    byId('progress-exercise').addEventListener('change', renderProgress);
    byId('exercise-save').addEventListener('click', saveExercise);
    byId('exercise-cancel').addEventListener('click', clearExerciseForm);
    byId('exercise-search').addEventListener('input', renderExerciseList);

    byId('exercise-list').addEventListener('click', function (event) {
        const action = event.target.dataset.action;
        const id     = event.target.dataset.id;

        if (action === 'edit-exercise') {
            editExercise(id);
        }
        else if (action === 'delete-exercise') {
            deleteExercise(id);
        }
    });

    clearExerciseForm();
}
