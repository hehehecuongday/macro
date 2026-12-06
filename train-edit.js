// =====================================================================
// train-edit.js : soạn buổi tập mẫu và danh sách bài tập
//
// Bài tập  : { id, name, group, kind, uni }                        (db.exercises)
// Buổi mẫu : { id, name, items: [{ exId, sets, kg, repMin, repMax }] }  (db.workouts)
//            kg chỉ dùng khi bài đó chưa tập lần nào
// =====================================================================

let templateDraft     = { id: null, name: '', items: [] };   // buổi mẫu đang soạn
let templateOriginal  = '';                                  // bản lúc mới mở, để biết có sửa gì chưa
let editingExerciseId = null;                                // bài đang sửa trong danh sách


function findWorkout(workoutId) {
    return db.workouts.find(function (workout) {
        return workout.id === workoutId;
    });
}


// ---------- Buổi tập mẫu ----------

function templateInputHtml(index, field, label) {
    let value = templateDraft.items[index][field];
    if (!hasNumber(value)) {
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
        const unit = exercise.kind === 'time' ? 'Seconds' : 'Rep';

        html += '<div class="drag-block exercise" data-key="' + i + '">'
             +      '<div class="item-top">'
             +          '<span class="drag-handle" aria-label="Hold to drag">≡</span>'
             +          '<b class="grow">' + escapeHtml(exercise.name) + '</b>'
             +          '<button class="small danger" data-action="remove-item" data-index="' + i + '">Remove</button>'
             +      '</div>'
             +      '<div class="template-row extra">'
             +          templateInputHtml(i, 'sets',   'Số set')
             +          templateInputHtml(i, 'kg',     'Kg')
             +          templateInputHtml(i, 'repMin', unit + ' từ')
             +          templateInputHtml(i, 'repMax', unit + ' to')
             +      '</div>'
             +  '</div>';
    }

    byId('template-items').innerHTML = html;
}

// Mở màn soạn. workoutId = null là tạo buổi mới.
function openTemplate(workoutId) {
    const workout = findWorkout(workoutId);

    if (workout) {
        templateDraft = JSON.parse(JSON.stringify(workout));     // sửa trên bản chép
    }
    else {
        templateDraft = { id: null, name: '', items: [] };
    }
    templateOriginal = JSON.stringify(templateDraft);

    byId('template-name').value        = templateDraft.name;
    byId('template-title').textContent = workout ? 'Edit workout' : 'New workout';
    byId('template-delete').hidden     = !workout;
    byId('template-items').innerHTML   = '';
    clearPickers(byId('train-template'));

    trainView = 'template';
    renderTrain();
    window.scrollTo(0, 0);
}

// Nút "‹ Danh sách" và "Huỷ"
function cancelTemplate() {
    const changed = JSON.stringify(templateDraft) !== templateOriginal;
    if (changed && !confirm('Discard unsaved changes?')) {
        return;
    }
    closeToList();
}

function saveTemplate() {
    const name = templateDraft.name.trim();

    if (name === '') {
        alert('Name the workout.');
        return;
    }
    if (templateDraft.items.length === 0) {
        alert('Add at least 1 exercise.');
        return;
    }
    for (const item of templateDraft.items) {
        if (!Number.isInteger(item.sets) || item.sets < 1 || item.sets > 20) {
            alert('Sets must be a whole number from 1 to 20.');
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
    closeToList();
    showToast('Workout saved: ' + name);
}

function deleteTemplate() {
    if (!confirm('Delete this workout template? Past sessions stay unchanged.')) {
        return;
    }
    db.workouts = db.workouts.filter(function (one) {
        return one.id !== templateDraft.id;
    });
    saveDb();
    closeToList();
}


// ---------- Danh sách bài tập ----------

// Đổi "Tập từng bên" của 1 bài. Buổi đang tập đổi theo, buổi đã hoàn thành giữ nguyên.
function setExerciseUni(exId, uni) {
    const exercise = findExercise(exId);
    if (exercise) {
        exercise.uni = uni;
    }

    for (const found of allSessions()) {
        if (isDone(found.session)) {
            continue;
        }
        for (const item of found.session.exercises) {
            if (item.exId === exId) {
                item.uni = uni;
            }
        }
    }
}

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
            const tag = exercise.uni ? ' <span class="muted">(per side)</span>' : '';

            html += '<div class="line"><span>' + escapeHtml(exercise.name) + tag + '</span><span>'
                 +      '<button class="small" data-action="edit-exercise" data-id="' + exercise.id + '">Edit</button> '
                 +      '<button class="small danger" data-action="delete-exercise" data-id="' + exercise.id + '">Delete</button>'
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
    byId('exercise-uni').checked      = false;
    byId('exercise-save').textContent = 'Add exercise';
    byId('exercise-cancel').hidden    = true;
}

function editExercise(exId) {
    const exercise                    = findExercise(exId);
    editingExerciseId                 = exId;
    byId('exercise-name').value       = exercise.name;
    byId('exercise-group').value      = exercise.group;
    byId('exercise-kind').value       = exercise.kind;
    byId('exercise-uni').checked      = Boolean(exercise.uni);
    byId('exercise-save').textContent = 'Save changes';
    byId('exercise-cancel').hidden    = false;
    byId('exercise-form').scrollIntoView({ behavior: 'smooth' });
}

function saveExercise() {
    const name = byId('exercise-name').value.trim();
    if (name === '') {
        alert('Enter an exercise name.');
        return;
    }

    const values = {
        name:  name,
        group: byId('exercise-group').value,
        kind:  byId('exercise-kind').value
    };
    const uni = byId('exercise-uni').checked && values.kind !== 'time';

    let exId = editingExerciseId;
    if (exId) {
        Object.assign(findExercise(exId), values);
    }
    else {
        exId = newId();
        db.exercises.push(Object.assign({ id: exId }, values));
    }
    setExerciseUni(exId, uni);

    saveDb();
    clearExerciseForm();
    renderAll();
    showToast('Exercise saved');
}

function deleteExercise(exId) {
    const exercise = findExercise(exId);
    if (!confirm('Delete "' + exercise.name + '"? It is also removed from workout templates and Progress. '
               + 'Past sessions stay unchanged.')) {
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
    renderAll();
}


// ---------- Gắn sự kiện ----------

function setupTrainEdit() {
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

    byId('template-name').addEventListener('input', function (event) {
        templateDraft.name = event.target.value;
    });
    byId('template-back').addEventListener('click', cancelTemplate);
    byId('template-cancel').addEventListener('click', cancelTemplate);
    byId('template-save').addEventListener('click', saveTemplate);
    byId('template-delete').addEventListener('click', deleteTemplate);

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
