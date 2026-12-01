// =====================================================================
// tab-train.js : tab "Tập"
//
// Bài tập   : { id, name, group, kind }                   (db.exercises)
// Buổi mẫu  : { id, name, items: [{ exId, sets, repMin, repMax }] }  (db.workouts)
// Buổi đã tập (nằm trong ngày):
//   { id, name, exercises: [{ id, exId, name, kind, repMin, repMax,
//                             sets: [{ kg, reps, rir, sec }] }] }
// =====================================================================

let templateDraft     = { id: null, name: '', items: [] };   // buổi mẫu đang soạn
let editingExerciseId = null;                                // bài đang sửa


// ---------- Hàm dùng chung ----------

function findExercise(exId) {
    return db.exercises.find(function (exercise) {
        return exercise.id === exId;
    });
}

// Danh sách <option> các bài khớp ô tìm kiếm, gom theo nhóm cơ
function exerciseOptions(query) {
    let html = '';

    for (const key in EXERCISE_GROUPS) {
        const list = db.exercises.filter(function (exercise) {
            return exercise.group === key && matchSearch(exercise.name, query);
        });

        if (list.length > 0) {
            html += '<optgroup label="' + EXERCISE_GROUPS[key] + '">';
            for (const exercise of list) {
                html += '<option value="' + exercise.id + '">' + escapeHtml(exercise.name) + '</option>';
            }
            html += '</optgroup>';
        }
    }

    if (html === '') {
        html = '<option value="">Không tìm thấy bài nào</option>';
    }
    return html;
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

// Lần tập gần nhất TRƯỚC buổi "sessionId" của ngày đang xem
function previousResult(exId, kind, sessionId) {
    const sessions = readDay(currentDate).sessions || [];
    const position = sessions.findIndex(function (session) {
        return session.id === sessionId;
    });
    const earlierToday = sessions.slice(0, position).map(function (session) {
        return session.id;
    });

    const history = exerciseHistory(exId, kind).filter(function (item) {
        return item.date < currentDate
            || (item.date === currentDate && earlierToday.includes(item.sessionId));
    });

    return history.length > 0 ? history[history.length - 1] : null;
}

function emptySet(kind) {
    return {
        kg:   kind === 'body' ? 0 : null,
        reps: null,
        rir:  null,
        sec:  null
    };
}

// Thêm 1 bài vào buổi tập, điền sẵn số liệu lần trước
function addExerciseToSession(session, exId, setCount, repMin, repMax) {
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
    const previous = previousResult(exId, exercise.kind, session.id);

    for (let i = 0; i < setCount; i++) {
        const set = emptySet(exercise.kind);
        if (previous) {
            // Lần này nhiều set hơn lần trước thì lấy set cuối
            const source = previous.sets[Math.min(i, previous.sets.length - 1)];
            set.kg       = source.kg;
            set.reps     = source.reps;
            set.sec      = source.sec;
        }
        item.sets.push(set);
    }

    session.exercises.push(item);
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
                addExerciseToSession(session, item.exId, item.sets, item.repMin, item.repMax);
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

function setInputHtml(sessionId, item, index, field, label) {
    let value = item.sets[index][field];
    if (value === null || value === undefined) {
        value = '';
    }
    return '<input inputmode="decimal" aria-label="' + label + '" placeholder="' + label + '"'
         + ' data-session="' + sessionId + '" data-item="' + item.id + '"'
         + ' data-set="' + index + '" data-field="' + field + '" value="' + value + '">';
}

function sessionExerciseHtml(session, item) {
    const previous = previousResult(item.exId, item.kind, session.id);
    let previousText = 'Chưa có lần tập trước';
    if (previous) {
        previousText = 'Lần trước (' + shortDate(previous.date) + '): '
                     + previous.sets.map(function (set) {
                           return setText(set, item.kind);
                       }).join(', ');
    }

    const ids = 'data-session="' + session.id + '" data-item="' + item.id + '"';

    // Tiêu đề cột
    let weightLabel = 'kg';
    if (item.kind === 'body') {
        weightLabel = 'Tạ thêm (kg)';
    }

    let header = '<div class="set-row muted"><span></span><span>' + weightLabel + '</span><span>Rep</span><span>RIR</span><span></span></div>';
    if (item.kind === 'time') {
        header = '<div class="set-row time muted"><span></span><span>Giây</span><span></span></div>';
    }

    let rows = '';
    for (let i = 0; i < item.sets.length; i++) {
        let inputs = setInputHtml(session.id, item, i, 'kg',   'kg')
                   + setInputHtml(session.id, item, i, 'reps', 'rep')
                   + setInputHtml(session.id, item, i, 'rir',  'RIR');
        let css    = 'set-row';

        if (item.kind === 'time') {
            inputs = setInputHtml(session.id, item, i, 'sec', 'giây');
            css    = 'set-row time';
        }

        rows += '<div class="' + css + '"><b>' + (i + 1) + '</b>' + inputs
             +  '<button class="small danger" data-action="delete-set" data-set="' + i + '" ' + ids + '>×</button></div>';
    }

    return '<div class="exercise">'
         +     '<div class="item-top">'
         +         '<b>' + escapeHtml(item.name) + '</b>'
         +         '<button class="small danger" data-action="delete-item" ' + ids + '>Xoá bài</button>'
         +     '</div>'
         +     '<div class="muted">' + targetText(item) + '</div>'
         +     '<div class="muted">' + previousText + '</div>'
         +     header
         +     rows
         +     '<button class="small" data-action="add-set" ' + ids + '>+ Thêm set</button>'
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
             +      '</div>';

        for (const item of session.exercises) {
            html += sessionExerciseHtml(session, item);
        }

        html +=     '<div class="exercise">'
             +          '<label>Thêm bài vào buổi này'
             +              '<input type="search" class="session-search" placeholder="tìm bài">'
             +          '</label>'
             +          '<label><select class="session-select">' + exerciseOptions('') + '</select></label>'
             +          '<button data-action="add-item" data-session="' + session.id + '">+ Thêm bài</button>'
             +      '</div>'
             +  '</div>';
    }

    byId('session-list').innerHTML = html;
}

function handleSessionClick(button) {
    const action    = button.dataset.action;
    const sessionId = button.dataset.session;

    if (!action) {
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
    else if (action === 'add-item') {
        const exId = button.parentElement.querySelector('.session-select').value;
        if (!exId) {
            alert('Chưa chọn bài.');
            return;
        }
        addExerciseToSession(findSession(sessionId), exId, 1, null, null);
    }
    else if (action === 'delete-item') {
        if (!confirm('Xoá bài này khỏi buổi tập?')) {
            return;
        }
        const session     = findSession(sessionId);
        session.exercises = session.exercises.filter(function (item) {
            return item.id !== button.dataset.item;
        });
    }
    else if (action === 'add-set') {
        const item = findSessionExercise(sessionId, button.dataset.item);
        const last = item.sets[item.sets.length - 1];
        const set  = emptySet(item.kind);
        if (last) {
            set.kg   = last.kg;
            set.reps = last.reps;
            set.sec  = last.sec;
        }
        item.sets.push(set);
    }
    else if (action === 'delete-set') {
        const item = findSessionExercise(sessionId, button.dataset.item);
        item.sets.splice(Number(button.dataset.set), 1);
    }

    saveDb();
    renderAll();
}

// Lưu ngay khi đang gõ. Không vẽ lại danh sách để bàn phím không bị đóng.
function handleSetInput(input) {
    const data = input.dataset;
    const item = findSessionExercise(data.session, data.item);

    item.sets[Number(data.set)][data.field] = parseNumber(input.value);

    saveDb();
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
    if (value === null) {
        value = '';
    }
    return '<label>' + label
         + '<input inputmode="numeric" data-index="' + index + '" data-field="' + field + '" value="' + value + '">'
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

        html += '<div class="exercise">'
             +      '<div class="item-top">'
             +          '<b>' + escapeHtml(exercise.name) + '</b>'
             +          '<button class="small danger" data-action="remove-item" data-index="' + i + '">Bỏ</button>'
             +      '</div>'
             +      '<div class="template-row">'
             +          templateInputHtml(i, 'sets',   'Số set')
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

function addTemplateItem() {
    const exId = byId('template-exercise').value;
    if (!exId) {
        alert('Chưa chọn bài.');
        return;
    }
    templateDraft.items.push({ exId: exId, sets: 1, repMin: null, repMax: null });
    renderTemplateItems();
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

    html += '<h3>5 lần gần nhất</h3>';
    for (const item of history.slice(-5).reverse()) {
        html += '<div class="line"><span>' + shortDate(item.date) + '</span><span>'
             +  item.sets.map(function (set) {
                    return setText(set, exercise.kind);
                }).join(', ')
             +  '</span></div>';
    }

    byId('progress-view').innerHTML = html;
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


// ---------- Vẽ và gắn sự kiện ----------

function renderTemplateExerciseSelect() {
    const select = byId('template-exercise');
    const chosen = select.value;
    select.innerHTML = exerciseOptions(byId('template-search').value);

    for (const option of select.options) {
        if (option.value === chosen) {
            select.value = chosen;
        }
    }
}

function renderTrain() {
    renderTemplateSelect();
    renderSessions();
    renderTemplateList();
    renderTemplateItems();
    renderTemplateExerciseSelect();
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

    byId('session-list').addEventListener('click', function (event) {
        handleSessionClick(event.target);
    });

    byId('session-list').addEventListener('input', function (event) {
        const target = event.target;

        if (target.classList.contains('session-search')) {
            const select     = target.closest('.exercise').querySelector('.session-select');
            select.innerHTML = exerciseOptions(target.value);
        }
        else if (target.dataset.field) {
            handleSetInput(target);
        }
    });

    byId('template-name').addEventListener('input', function (event) {
        templateDraft.name = event.target.value;
    });
    byId('template-search').addEventListener('input', renderTemplateExerciseSelect);
    byId('template-add-item').addEventListener('click', addTemplateItem);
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
