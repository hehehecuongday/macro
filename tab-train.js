// =====================================================================
// tab-train.js : tab "Tập"
//
// Tab có 3 màn, mỗi lúc chỉ hiện 1 màn (biến trainView):
//   'list'     : danh sách buổi, lịch sử, tiến bộ, danh sách bài
//   'session'  : 1 buổi tập                  (train-session.js)
//   'template' : soạn buổi tập mẫu           (train-edit.js)
// Số liệu và biểu đồ nằm trong train-history.js
// =====================================================================

const SUGGEST_COUNT = 8;     // số bài gợi ý tối đa khi gõ tên

let trainView = 'list';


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
        html += '<button class="small create" data-pick="">+ Create new exercise: ' + escapeHtml(query.trim()) + '</button>';
    }

    return html;
}

function pickerHtml(label, attributes) {
    return '<div class="picker" ' + attributes + '>'
         +     '<label>' + label
         +         '<input type="search" class="pick-input" placeholder="type exercise name">'
         +     '</label>'
         +     '<div class="suggest"></div>'
         + '</div>';
}

function clearPickers(container) {
    for (const input of container.querySelectorAll('.pick-input')) {
        input.value = '';
    }
    for (const box of container.querySelectorAll('.suggest')) {
        box.innerHTML = '';
    }
}

function createExercise(name) {
    const exercise = { id: newId(), name: name, group: 'khac', kind: 'weight' };
    db.exercises.push(exercise);
    showToast('Exercise created');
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
        const reps = defaultReps(findExercise(exId).kind);
        templateDraft.items.push({ exId: exId, sets: 1, kg: null, repMin: reps.repMin, repMax: reps.repMax });
        clearPickers(byId('train-template'));
    }
    else if (target === 'add') {
        const reps = defaultReps(findExercise(exId).kind);
        addExerciseToSession(findSession(picker.dataset.session), exId, 1, reps.repMin, reps.repMax, null);
    }
    else if (target === 'replace') {
        replaceExercise(picker.dataset.session, picker.dataset.item, exId);
        openItemId = null;
    }

    saveDb();
    renderAll();
}


// ---------- Màn danh sách ----------

// Dòng "Đang tập: ..." cho các buổi chưa hoàn thành
function renderActiveSessions() {
    let html = '';

    for (const found of allSessions()) {
        if (isDone(found.session)) {
            continue;
        }
        const when = found.date === todayString() ? 'today' : dateLabel(found.date);

        html += '<div class="card active-session">'
             +      '<span class="grow">In progress: <b>' + escapeHtml(found.session.name) + '</b><br>'
             +          '<span class="muted">' + when + '</span></span>'
             +      '<button class="small go" data-action="open-session" data-id="' + found.session.id + '">Resume</button>'
             +  '</div>';
    }

    byId('active-sessions').innerHTML = html;
}

function workoutRowHtml(id, name, note, canEdit) {
    let edit = '';
    if (canEdit) {
        edit = '<button class="small" data-action="edit-template" data-id="' + id + '">Edit</button>';
    }

    return '<div class="line workout">'
         +     '<span class="grow"><b>' + escapeHtml(name) + '</b><br><span class="muted">' + note + '</span></span>'
         +     '<button class="small go" data-action="train" data-id="' + id + '">Start</button>'
         +     edit
         + '</div>';
}

function renderWorkoutList() {
    let html = '';

    for (const workout of db.workouts) {
        html += workoutRowHtml(workout.id, workout.name, statsText(templateStats(workout)), true);
    }
    html += workoutRowHtml('', 'Empty workout', 'add exercises yourself', false);

    byId('workout-list').innerHTML = html;

    // Đang xem ngày khác hôm nay thì nhắc buổi sẽ ghi vào ngày nào
    const note       = byId('train-date-note');
    note.hidden      = currentDate === todayString();
    note.textContent = 'Start will log to ' + dateLabel(currentDate) + '.';
}

// " · 52 min · 9 exercises · 11 sets" sau tên buổi (buổi cũ không có mốc giờ thì bỏ phần giờ)
function durationNote(session) {
    const ms   = sessionDuration(session);
    let parts  = statsText(sessionStats(session));

    if (ms !== 0) {
        parts = durationText(ms) + ' · ' + parts;
    }
    return ' <span class="muted">· ' + parts + '</span>';
}

// Mục "Lịch sử": các buổi đã hoàn thành, mới nhất ở trên
function renderHistoryList() {
    let html = '';

    for (const found of allSessions().reverse()) {
        if (!isDone(found.session)) {
            continue;
        }
        html += '<div class="line">'
             +      '<span class="date">' + dateLabel(found.date) + '</span>'
             +      '<span class="grow">' + escapeHtml(found.session.name) + durationNote(found.session) + '</span>'
             +      '<button class="small" data-action="open-session" data-id="' + found.session.id + '">Open</button>'
             +  '</div>';
    }

    byId('history-list').innerHTML = html || '<p class="muted">No workouts yet.</p>';
}

function closeToList() {
    trainView     = 'list';
    openSessionId = null;
    openItemId    = null;
    chartItemId   = null;
    renderAll();
    window.scrollTo(0, 0);
}

// Rời tab Tập hoặc đổi ngày thì đóng buổi đang mở (buổi vẫn được giữ)
function leaveSession() {
    if (trainView === 'session') {
        closeToList();
    }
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
    // Buổi đang mở không còn nữa (vd vừa khôi phục sao lưu) thì về danh sách
    if (trainView === 'session' && !findSession(openSessionId)) {
        trainView = 'list';
    }

    byId('train-list').hidden     = trainView !== 'list';
    byId('train-session').hidden  = trainView !== 'session';
    byId('train-template').hidden = trainView !== 'template';

    renderActiveSessions();
    renderWorkoutList();
    renderHistoryList();
    renderSession();
    renderTemplateItems();
    renderProgress();
    renderExerciseList();
}

function setupTrain() {
    const tab = byId('tab-train');

    // Dùng chung cho cả tab: kéo thả, gõ tên bài, chọn gợi ý
    tab.addEventListener('pointerdown', function (event) {
        startDrag(event, dropExercises);
    });

    tab.addEventListener('input', function (event) {
        if (event.target.classList.contains('pick-input')) {
            const picker = event.target.closest('.picker');
            picker.querySelector('.suggest').innerHTML = suggestionsHtml(event.target.value);
        }
    });

    tab.addEventListener('click', function (event) {
        const button = event.target.closest('button');
        if (button && button.dataset.pick !== undefined) {
            handlePick(button);
        }
    });

    // Màn danh sách
    byId('train-list').addEventListener('click', function (event) {
        const action = event.target.dataset.action;
        const id     = event.target.dataset.id;

        if (action === 'train') {
            startSession(id);
        }
        else if (action === 'edit-template') {
            openTemplate(id);
        }
        else if (action === 'open-session') {
            openSession(id);
        }
    });

    byId('workout-new').addEventListener('click', function () {
        openTemplate(null);
    });

    byId('progress-exercise').addEventListener('change', renderProgress);
    byId('progress-card').addEventListener('toggle', scrollChartsToEnd);

    // Màn buổi tập
    byId('train-session').addEventListener('click', function (event) {
        const button = event.target.closest('button');
        if (button && button.dataset.action) {
            handleSessionClick(button);
        }
    });

    byId('train-session').addEventListener('input', function (event) {
        if (event.target.dataset.field) {
            handleSetInput(event.target);
        }
    });

    byId('train-session').addEventListener('change', function (event) {
        if (event.target.dataset.uni) {
            handleUniChange(event.target);
        }
    });

    setupTrainEdit();
}
