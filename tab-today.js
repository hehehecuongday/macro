// =====================================================================
// tab-today.js : tab "Hôm nay" (tổng kết ngày, mục tiêu macro, sao lưu)
// =====================================================================

function macroBar(label, eaten, target) {
    let percent = 0;
    if (target > 0) {
        percent = Math.min(100, eaten / target * 100);
    }

    const left = round1(target - eaten);
    let note   = left + ' g left';
    let css    = '';
    if (left < 0) {
        note = (-left) + ' g over';
        css  = 'over';
    }

    return '<div class="bar-row ' + css + '">'
         +     '<div class="bar-text">'
         +         '<span><b>' + label + '</b> ' + round1(eaten) + ' / ' + target + ' g</span>'
         +         '<span>' + note + '</span>'
         +     '</div>'
         +     '<div class="bar"><div style="width:' + percent + '%"></div></div>'
         + '</div>';
}

// Ghi chú dưới thanh macro khi hôm nay đang bù calo
function catchUpNote(goal) {
    if (goal.carbCut > 0) {
        return '<p class="muted">Carb target lowered by ' + goal.carbCut + ' g to catch up after an over-target day.</p>';
    }
    return '';
}

function renderToday() {
    const day      = readDay(currentDate);
    const total    = sumMacro(day.meals);
    const settings = db.settings;
    const goal     = todayTargets(currentDate);   // mục tiêu macro sau khi trừ phần bù calo (nếu có)
    const target   = kcalOf(goal.p, goal.f, goal.c);
    const left     = Math.round(target - total.kcal);

    let leftText = left + ' kcal left';
    if (left < 0) {
        leftText = (-left) + ' kcal over';
    }

    byId('today-macro').innerHTML =
          '<div class="big">' + Math.round(total.kcal) + ' <small>/ ' + Math.round(target) + ' kcal</small></div>'
        + '<div class="muted">' + leftText + '</div>'
        + macroBar('Protein', total.p, goal.p)
        + macroBar('Fat',     total.f, goal.f)
        + macroBar('Carb',    total.c, goal.c)
        + catchUpNote(goal);

    // Cân nặng
    let weightText = 'not set';
    if (day.weight) {
        weightText = day.weight + ' kg';
    }

    // Steps
    let stepText = 'not set';
    if (day.steps !== undefined) {
        stepText = day.steps.toLocaleString('en-US');
        if (settings.stepGoal > 0) {
            stepText += ' / ' + settings.stepGoal.toLocaleString('en-US');
        }
    }

    // Cardio
    let cardioText = 'none';
    if (day.cardio.length > 0) {
        let seconds = 0;
        let km      = 0;
        for (const item of day.cardio) {
            seconds += item.seconds;
            km      += item.km || 0;
        }
        cardioText = day.cardio.length + ' session(s), ' + Math.round(seconds / 60) + ' min';
        if (km > 0) {
            cardioText += ', ' + round1(km) + ' km';
        }
    }

    // Tập tạ
    let trainText = 'none';
    const sessions = day.sessions || [];
    if (sessions.length > 0) {
        trainText = sessions.map(function (session) {
            const count = countSets(session);
            let note    = sessionStats(session).sets + ' set';
            if (!isDone(session)) {
                note = 'in progress, ' + count.filled + '/' + count.total + ' sets logged';
            }
            return escapeHtml(session.name) + ' (' + note + ')';
        }).join('<br>');
    }

    byId('today-other').innerHTML =
          '<div class="line"><span>Weight</span><b>' + weightText + '</b></div>'
        + '<div class="line"><span>Steps</span><b>'    + stepText   + '</b></div>'
        + '<div class="line"><span>Cardio</span><b>'   + cardioText + '</b></div>'
        + '<div class="line"><span>Lifting</span><b>'   + trainText  + '</b></div>';

    renderPlan();
    renderSuggest();

    // Mục tiêu
    setInput('target-p', settings.targetP);
    setInput('target-f', settings.targetF);
    setInput('target-c', settings.targetC);
    byId('target-kcal').textContent = 'Total target: ' + Math.round(target) + ' kcal';
}

function saveTargets() {
    const p = parseNumber(byId('target-p').value);
    const f = parseNumber(byId('target-f').value);
    const c = parseNumber(byId('target-c').value);

    if (p === null || f === null || c === null) {
        alert('Enter all 3 numbers: protein, fat, carb.');
        return;
    }

    db.settings.targetP = p;
    db.settings.targetF = f;
    db.settings.targetC = c;
    saveDb();
    renderAll();
    showToast('Target saved');
}


// ---------- Sao lưu / khôi phục ----------

function exportBackup() {
    const text     = JSON.stringify(db, null, 2);
    const fileName = 'macro-backup-' + todayString() + '.json';
    const file     = new File([text], fileName, { type: 'application/json' });

    // iPhone: mở bảng Chia sẻ, chọn "Lưu vào Tệp"
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
        navigator.share({ files: [file] }).catch(function (error) {
            if (error.name !== 'AbortError') {
                downloadFile(file);
            }
        });
    }
    else {
        downloadFile(file);
    }
}

function downloadFile(file) {
    const link    = document.createElement('a');
    link.href     = URL.createObjectURL(file);
    link.download = file.name;
    document.body.appendChild(link);
    link.click();
    link.remove();
}

function importBackup(file) {
    const reader = new FileReader();

    reader.onload = function () {
        let data = null;
        try {
            data = JSON.parse(reader.result);
        }
        catch (error) {
            alert('The file is not valid JSON.');
            return;
        }

        if (!isValidDb(data)) {
            alert('This file is not a backup of this app.');
            return;
        }

        if (confirm('Replace ALL current data with the data in this file?')) {
            upgradeDb(data);
            db = data;
            saveDb();
            renderAll();
            showToast('Restored');
        }
    };

    reader.readAsText(file);
}

function setupToday() {
    setupPlan();
    setupSuggest();
    byId('target-save').addEventListener('click', saveTargets);
    byId('backup-export').addEventListener('click', exportBackup);

    byId('backup-import').addEventListener('change', function (event) {
        const file = event.target.files[0];
        if (file) {
            importBackup(file);
        }
        event.target.value = '';
    });
}
