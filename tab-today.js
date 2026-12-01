// =====================================================================
// tab-today.js : tab "Hôm nay" (tổng kết ngày, mục tiêu macro, sao lưu)
// =====================================================================

function macroBar(label, eaten, target) {
    let percent = 0;
    if (target > 0) {
        percent = Math.min(100, eaten / target * 100);
    }

    const left = round1(target - eaten);
    let note   = 'còn ' + left + ' g';
    let css    = '';
    if (left < 0) {
        note = 'dư ' + (-left) + ' g';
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

function renderToday() {
    const day      = readDay(currentDate);
    const total    = sumMacro(day.meals);
    const settings = db.settings;
    const target   = kcalOf(settings.targetP, settings.targetF, settings.targetC);
    const left     = Math.round(target - total.kcal);

    let leftText = 'Còn ' + left + ' kcal';
    if (left < 0) {
        leftText = 'Dư ' + (-left) + ' kcal';
    }

    byId('today-macro').innerHTML =
          '<div class="big">' + Math.round(total.kcal) + ' <small>/ ' + Math.round(target) + ' kcal</small></div>'
        + '<div class="muted">' + leftText + '</div>'
        + macroBar('Protein', total.p, settings.targetP)
        + macroBar('Fat',     total.f, settings.targetF)
        + macroBar('Carb',    total.c, settings.targetC);

    // Cân nặng
    let weightText = 'chưa nhập';
    if (day.weight) {
        weightText = day.weight + ' kg';
    }

    // Steps
    let stepText = 'chưa nhập';
    if (day.steps !== undefined) {
        stepText = day.steps.toLocaleString('vi-VN');
        if (settings.stepGoal > 0) {
            stepText += ' / ' + settings.stepGoal.toLocaleString('vi-VN');
        }
    }

    // Cardio
    let cardioText = 'chưa có';
    if (day.cardio.length > 0) {
        let seconds = 0;
        let km      = 0;
        for (const item of day.cardio) {
            seconds += item.seconds;
            km      += item.km || 0;
        }
        cardioText = day.cardio.length + ' buổi, ' + Math.round(seconds / 60) + ' phút';
        if (km > 0) {
            cardioText += ', ' + round1(km) + ' km';
        }
    }

    // Tập tạ
    let trainText = 'chưa có';
    const sessions = day.sessions || [];
    if (sessions.length > 0) {
        trainText = sessions.map(function (session) {
            let done  = 0;
            let total = 0;
            for (const exercise of session.exercises) {
                for (const set of exercise.sets) {
                    total += 1;
                    if (isFilled(set, exercise.kind)) {
                        done += 1;
                    }
                }
            }
            return escapeHtml(session.name) + ' (đã ghi ' + done + '/' + total + ' set)';
        }).join('<br>');
    }

    byId('today-other').innerHTML =
          '<div class="line"><span>Cân nặng</span><b>' + weightText + '</b></div>'
        + '<div class="line"><span>Steps</span><b>'    + stepText   + '</b></div>'
        + '<div class="line"><span>Cardio</span><b>'   + cardioText + '</b></div>'
        + '<div class="line"><span>Tập tạ</span><b>'   + trainText  + '</b></div>';

    // Mục tiêu
    setInput('target-p', settings.targetP);
    setInput('target-f', settings.targetF);
    setInput('target-c', settings.targetC);
    byId('target-kcal').textContent = 'Tổng mục tiêu: ' + Math.round(target) + ' kcal';
}

function saveTargets() {
    const p = parseNumber(byId('target-p').value);
    const f = parseNumber(byId('target-f').value);
    const c = parseNumber(byId('target-c').value);

    if (p === null || f === null || c === null) {
        alert('Nhập đủ 3 số protein, fat, carb.');
        return;
    }

    db.settings.targetP = p;
    db.settings.targetF = f;
    db.settings.targetC = c;
    saveDb();
    renderAll();
    showToast('Đã lưu mục tiêu');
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
            alert('File không phải JSON hợp lệ.');
            return;
        }

        if (!isValidDb(data)) {
            alert('File này không phải file sao lưu của app.');
            return;
        }

        if (confirm('Thay TOÀN BỘ dữ liệu hiện tại bằng dữ liệu trong file?')) {
            upgradeDb(data);
            db = data;
            saveDb();
            renderAll();
            showToast('Đã khôi phục');
        }
    };

    reader.readAsText(file);
}

function setupToday() {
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
