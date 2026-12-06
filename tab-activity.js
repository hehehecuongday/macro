// =====================================================================
// tab-activity.js : tab "Vận động" (steps và cardio)
//
// 1 buổi cardio: { id, type, seconds, km (có thể null), hr (có thể null) }
// =====================================================================

let editingCardioId = null;


// ---------- Steps ----------

function saveSteps() {
    const steps = parseNumber(byId('steps-input').value);
    if (steps === null) {
        alert('Enter the step count.');
        return;
    }
    editDay(currentDate).steps = Math.round(steps);
    saveDb();
    renderAll();
    showToast('Steps saved');
}

function deleteSteps() {
    delete editDay(currentDate).steps;
    byId('steps-input').value = '';
    saveDb();
    renderAll();
}

function saveStepGoal() {
    const goal = parseNumber(byId('step-goal').value);
    if (goal === null) {
        alert('Enter a step goal (0 = none).');
        return;
    }
    db.settings.stepGoal = Math.round(goal);
    saveDb();
    renderAll();
    showToast('Goal saved');
}

function renderStepHistory() {
    let html = '';

    for (let i = 0; i < 7; i++) {
        const date = addDays(currentDate, -i);
        const day  = readDay(date);

        let text = '-';
        if (day.steps !== undefined) {
            text = day.steps.toLocaleString('en-US');
            if (db.settings.stepGoal > 0 && day.steps >= db.settings.stepGoal) {
                text += ' ✓';
            }
        }

        html += '<div class="line"><span>' + shortDate(date) + '</span><b>' + text + '</b></div>';
    }

    byId('steps-history').innerHTML = html;
}


// ---------- Cardio ----------

// Pace = thời gian cho 1 km, dạng 6:05 /km
function paceText(seconds, km) {
    const perKm = Math.round(seconds / km);
    return Math.floor(perKm / 60) + ':' + pad2(perKm % 60) + ' /km';
}

function durationText(seconds) {
    return Math.floor(seconds / 60) + ':' + pad2(seconds % 60);
}

function speedText(seconds, km) {
    return round1(km / (seconds / 3600)) + ' km/h';
}

function allCardioTypes() {
    return CARDIO_TYPES.concat(db.cardioTypes);
}

// "extra" : loại của buổi đang sửa, phòng khi loại đó đã bị xoá
function renderCardioTypes(extra) {
    const select = byId('cardio-type');
    const chosen = extra || select.value;
    const types  = allCardioTypes();

    if (extra && !types.includes(extra)) {
        types.push(extra);
    }

    select.innerHTML = types.map(function (type) {
        return '<option>' + escapeHtml(type) + '</option>';
    }).join('');

    if (types.includes(chosen)) {
        select.value = chosen;
    }

    let html = '';
    for (const type of db.cardioTypes) {
        html += '<div class="line"><span>' + escapeHtml(type) + '</span>'
             +  '<button class="small danger" data-type="' + escapeHtml(type) + '">Delete</button></div>';
    }
    byId('cardio-type-list').innerHTML = html;
}

function addCardioType() {
    const name = byId('cardio-type-name').value.trim();

    if (name === '') {
        alert('Enter a cardio type name.');
        return;
    }
    if (allCardioTypes().includes(name)) {
        alert('This type already exists.');
        return;
    }

    db.cardioTypes.push(name);
    byId('cardio-type-name').value = '';
    saveDb();
    renderCardioTypes(name);
    showToast('Added ' + name);
}

function deleteCardioType(name) {
    if (!confirm('Delete type "' + name + '"? Logged sessions stay unchanged.')) {
        return;
    }
    db.cardioTypes = db.cardioTypes.filter(function (type) {
        return type !== name;
    });
    saveDb();
    renderCardioTypes();
}

function renderCardioList() {
    const day = readDay(currentDate);
    let html  = '';

    for (const item of day.cardio) {
        let detail = durationText(item.seconds);
        if (item.km) {
            detail += ' · ' + item.km + ' km';
            if (PACE_TYPES.includes(item.type)) {
                detail += ' · ' + paceText(item.seconds, item.km);
            }
            else if (SPEED_TYPES.includes(item.type)) {
                detail += ' · ' + speedText(item.seconds, item.km);
            }
        }
        if (item.hr) {
            detail += ' · ' + item.hr + ' bpm';
        }

        html += '<div class="item">'
             +      '<b>' + escapeHtml(item.type) + '</b>'
             +      '<div class="muted">' + detail + '</div>'
             +      '<div class="item-actions">'
             +          '<button class="small" data-action="edit-cardio" data-id="' + item.id + '">Edit</button>'
             +          '<button class="small danger" data-action="delete-cardio" data-id="' + item.id + '">Delete</button>'
             +      '</div>'
             +  '</div>';
    }

    if (html === '') {
        html = '<p class="muted">No cardio logged for this day.</p>';
    }

    byId('cardio-list').innerHTML = html;
}

function clearCardioForm() {
    editingCardioId                 = null;
    byId('cardio-minutes').value    = '';
    byId('cardio-seconds').value    = '';
    byId('cardio-km').value         = '';
    byId('cardio-hr').value         = '';
    byId('cardio-save').textContent = 'Add cardio session';
    byId('cardio-cancel').hidden    = true;
}

function editCardio(cardioId) {
    const item = readDay(currentDate).cardio.find(function (one) {
        return one.id === cardioId;
    });

    editingCardioId                 = cardioId;
    renderCardioTypes(item.type);
    byId('cardio-minutes').value    = Math.floor(item.seconds / 60);
    byId('cardio-seconds').value    = item.seconds % 60;
    byId('cardio-km').value         = item.km || '';
    byId('cardio-hr').value         = item.hr || '';
    byId('cardio-save').textContent = 'Save changes';
    byId('cardio-cancel').hidden    = false;
    byId('cardio-form').scrollIntoView({ behavior: 'smooth' });
}

function saveCardio() {
    const minutes = parseNumber(byId('cardio-minutes').value) || 0;
    const seconds = parseNumber(byId('cardio-seconds').value) || 0;
    const total   = Math.round(minutes * 60 + seconds);

    if (total <= 0) {
        alert('Nhập thời gian tập.');
        return;
    }

    const item = {
        id:      editingCardioId || newId(),
        type:    byId('cardio-type').value,
        seconds: total,
        km:      parseNumber(byId('cardio-km').value),
        hr:      parseNumber(byId('cardio-hr').value)
    };

    const day = editDay(currentDate);

    if (editingCardioId) {
        const index = day.cardio.findIndex(function (one) {
            return one.id === editingCardioId;
        });
        day.cardio[index] = item;
    }
    else {
        day.cardio.push(item);
    }

    saveDb();
    clearCardioForm();
    renderAll();
    showToast('Cardio session saved');
}

function deleteCardio(cardioId) {
    if (!confirm('Delete this cardio session?')) {
        return;
    }
    const day  = editDay(currentDate);
    day.cardio = day.cardio.filter(function (one) {
        return one.id !== cardioId;
    });
    saveDb();
    clearCardioForm();
    renderAll();
}

function renderActivity() {
    const day = readDay(currentDate);

    let steps = '';
    if (day.steps !== undefined) {
        steps = day.steps;
    }

    setInput('steps-input', steps);
    setInput('step-goal', db.settings.stepGoal || '');
    renderStepHistory();
    renderCardioTypes();
    renderCardioList();
}

function setupActivity() {
    byId('steps-save').addEventListener('click', saveSteps);
    byId('steps-delete').addEventListener('click', deleteSteps);
    byId('step-goal-save').addEventListener('click', saveStepGoal);
    byId('cardio-save').addEventListener('click', saveCardio);
    byId('cardio-cancel').addEventListener('click', clearCardioForm);
    byId('cardio-type-add').addEventListener('click', addCardioType);

    byId('cardio-type-list').addEventListener('click', function (event) {
        if (event.target.dataset.type !== undefined) {
            deleteCardioType(event.target.dataset.type);
        }
    });

    byId('cardio-list').addEventListener('click', function (event) {
        const action = event.target.dataset.action;
        const id     = event.target.dataset.id;

        if (action === 'edit-cardio') {
            editCardio(id);
        }
        else if (action === 'delete-cardio') {
            deleteCardio(id);
        }
    });
}
