// =====================================================================
// train-history.js : số liệu các lần tập và biểu đồ cột của từng bài
//
// Bài "tập từng bên" (uni): 1 set có chung kg,
//   reps  / rir  là bên PHẢI
//   repsL / rirL là bên TRÁI
// =====================================================================

const HISTORY_COUNT = 3;     // số buổi gần nhất hiện dưới mỗi bài

const COLUMN_WIDTH  = 30;    // bề rộng 1 cột
const COLUMN_GAP    = 3;     // khoảng cách 2 cột cùng ngày
const DATE_GAP      = 18;    // khoảng cách giữa 2 ngày
const PLOT_HEIGHT   = 130;   // chiều cao cột cao nhất
const LABEL_HEIGHT  = 46;    // chỗ ghi số phía trên cột
const AXIS_HEIGHT   = 32;    // chỗ ghi P / T và ngày phía dưới cột


// ---------- Đọc 1 set ----------

// Bài này có ghi riêng 2 bên không (bài tính giây thì không)
function isUni(item) {
    return Boolean(item.uni) && item.kind !== 'time';
}

// Set đã ghi đủ số liệu chưa. Bài từng bên chỉ cần 1 bên có reps.
function isFilled(set, kind, uni) {
    if (kind === 'time') {
        return set.sec > 0;
    }
    const hasReps = set.reps > 0 || Boolean(uni && set.repsL > 0);
    if (kind === 'body') {
        return hasReps;
    }
    return set.kg !== null && hasReps;
}

// Số set 1 bài đã tập trong 1 buổi: chỉ đếm set đã ghi đủ số liệu.
// Bài từng bên (uni) thì mỗi bên có reps tính là 1 set.
function filledSetCount(item) {
    let count = 0;

    for (const set of item.sets) {
        if (!isFilled(set, item.kind, isUni(item))) {
            continue;
        }
        if (isUni(item)) {
            count += (set.reps > 0 ? 1 : 0) + (set.repsL > 0 ? 1 : 0);
        }
        else {
            count += 1;
        }
    }
    return count;
}

// Số bài và số set đã tập của 1 buổi: { exercises, sets }
function sessionStats(session) {
    const stats = { exercises: 0, sets: 0 };

    for (const item of session.exercises) {
        const count = filledSetCount(item);
        if (count > 0) {
            stats.exercises += 1;
            stats.sets      += count;
        }
    }
    return stats;
}

// Số bài và số set dự định của 1 buổi mẫu. Bài từng bên: mỗi set tính 2 (phải + trái).
function templateStats(workout) {
    const stats = { exercises: workout.items.length, sets: 0 };

    for (const item of workout.items) {
        const exercise = findExercise(item.exId);
        let sides      = 1;
        if (exercise && exercise.uni && exercise.kind !== 'time') {
            sides = 2;
        }
        stats.sets += item.sets * sides;
    }
    return stats;
}

// '9 exercises · 11 sets'
function statsText(stats) {
    return stats.exercises + ' exercises · ' + stats.sets + ' sets';
}

// Các bên đã tập của 1 set: [{ side, reps, rir }]. Bài thường thì side = ''.
function sidesOf(set) {
    if (!set.uni) {
        return [{ side: '', reps: set.reps, rir: set.rir }];
    }

    const sides = [
        { side: 'P', reps: set.reps,  rir: set.rir  },
        { side: 'T', reps: set.repsL, rir: set.rirL }
    ];
    return sides.filter(function (one) {
        return one.reps > 0;
    });
}

function hasNumber(value) {
    return value !== null && value !== undefined;
}

// '75kg × 6 (RIR 1)'   hoặc từng bên: '75kg: P × 6 (RIR 1), T × 5 (RIR 0)'
function setText(set, kind) {
    if (kind === 'time') {
        return set.sec + ' sec';
    }

    let weight = set.kg + 'kg';
    if (kind === 'body') {
        weight = set.kg > 0 ? '+' + set.kg + 'kg' : '';
    }

    const sides = sidesOf(set).map(function (one) {
        const rir = hasNumber(one.rir) ? ' (RIR ' + one.rir + ')' : '';

        if (one.side !== '') {
            return one.side + ' × ' + one.reps + rir;
        }
        if (weight === '') {
            return one.reps + ' rep' + rir;
        }
        return weight + ' × ' + one.reps + rir;
    });

    if (set.uni && weight !== '') {
        return weight + ': ' + sides.join(', ');
    }
    return sides.join(', ');
}


// ---------- Lịch sử ----------

// Mọi lần đã tập 1 bài, từ cũ đến mới: [{ date, sessionId, sets }]
// Mỗi set được chép ra, thêm "uni" để biết có ghi 2 bên hay không.
function exerciseHistory(exId, kind) {
    const history = [];

    for (const date of Object.keys(db.days).sort()) {
        for (const session of db.days[date].sessions || []) {
            const sets = [];

            for (const item of session.exercises) {
                if (item.exId !== exId || item.kind !== kind) {
                    continue;
                }
                for (const set of item.sets) {
                    if (isFilled(set, kind, isUni(item))) {
                        sets.push(Object.assign({}, set, { uni: isUni(item) }));
                    }
                }
            }

            if (sets.length > 0) {
                history.push({ date: date, sessionId: session.id, sets: sets });
            }
        }
    }

    return history;
}

// Gom các buổi cùng ngày thành 1 nhóm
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

// '2026-11-30' -> '30/11', khác năm nay thì thêm năm: '30/11/25'
function dateLabel(date) {
    if (date.slice(0, 4) === todayString().slice(0, 4)) {
        return shortDate(date);
    }
    return shortDate(date) + '/' + date.slice(2, 4);
}


// ---------- Biểu đồ cột ----------

// Các cột của 1 set: [{ value: chiều cao, labels: [chữ trên cột], side }]
function columnsOf(set, kind) {
    if (kind === 'time') {
        return [{ value: set.sec, labels: [set.sec + 's'], side: '' }];
    }

    const weight = set.kg || 0;
    const top    = kind === 'body' ? '+' + weight : String(weight);

    return sidesOf(set).map(function (one) {
        const labels = [top, 'x' + one.reps];
        if (hasNumber(one.rir)) {
            labels.push('R' + one.rir);
        }
        return { value: weight, labels: labels, side: one.side };
    });
}

// Chữ canh giữa tại (x, y)
function svgText(x, y, text) {
    return '<text text-anchor="middle" x="' + x + '" y="' + y + '">' + text + '</text>';
}

// history đã gom theo ngày. Mỗi set (mỗi bên) là 1 cột.
function columnChartHtml(history, kind) {
    const groups = history.map(function (item) {
        let columns = [];
        for (const set of item.sets) {
            columns = columns.concat(columnsOf(set, kind));
        }
        return { date: item.date, columns: columns };
    });

    let max = 1;
    for (const group of groups) {
        for (const column of group.columns) {
            max = Math.max(max, column.value);
        }
    }

    const baseline = LABEL_HEIGHT + PLOT_HEIGHT;
    const height   = baseline + AXIS_HEIGHT;
    let x          = DATE_GAP / 2;
    let body       = '';

    for (const group of groups) {
        const start = x;

        for (const column of group.columns) {
            const barHeight = Math.max(3, column.value / max * PLOT_HEIGHT);
            const top       = baseline - barHeight;
            const middle    = x + COLUMN_WIDTH / 2;
            const css       = column.side === 'T' ? 'bar-column left' : 'bar-column';

            body += '<rect class="' + css + '" rx="3" x="' + x + '" y="' + top + '" width="' + COLUMN_WIDTH
                  + '" height="' + barHeight + '"/>';

            // Dòng cuối cùng nằm sát đỉnh cột
            for (let i = 0; i < column.labels.length; i++) {
                body += svgText(middle, top - 4 - (column.labels.length - 1 - i) * 13, column.labels[i]);
            }
            if (column.side !== '') {
                body += svgText(middle, baseline + 14, column.side);
            }

            x += COLUMN_WIDTH + COLUMN_GAP;
        }

        x -= COLUMN_GAP;
        body += svgText((start + x) / 2, baseline + 28, dateLabel(group.date));
        x += DATE_GAP;
    }

    const width = x - DATE_GAP / 2;

    return '<svg viewBox="0 0 ' + width + ' ' + height + '" style="width:' + width + 'px; height:' + height + 'px">'
         +     '<line class="grid" x1="0" x2="' + width + '" y1="' + baseline + '" y2="' + baseline + '"/>'
         +     body
         + '</svg>';
}

// Biểu đồ + danh sách tất cả các lần của 1 bài
function progressHtml(exId, kind) {
    const history = historyByDate(exerciseHistory(exId, kind));
    if (history.length === 0) {
        return '<p class="muted">No training data yet.</p>';
    }

    let note = 'Each bar is 1 set, height = kg. Above the bar: kg, reps, RIR.';
    if (kind === 'body') {
        note = 'Each bar is 1 set, height = added kg. Above the bar: kg, reps, RIR.';
    }
    else if (kind === 'time') {
        note = 'Each bar is 1 set, height = seconds.';
    }

    const hasSides = history.some(function (item) {
        return item.sets.some(function (set) {
            return set.uni;
        });
    });
    if (hasSides) {
        note += ' R: right, L: left.';
    }

    let html = '<p class="muted">' + note + '</p>'
             + '<div class="column-chart">' + columnChartHtml(history, kind) + '</div>'
             + '<h3>All sessions</h3>';

    for (const item of history.slice().reverse()) {
        const lines = item.sets.map(function (set) {
            return setText(set, kind);
        });
        html += '<div class="line"><span>' + dateLabel(item.date) + '</span>'
             +  '<span class="set-list">' + lines.join('<br>') + '</span></div>';
    }

    return html;
}

// Biểu đồ dài hơn màn hình thì cuộn sẵn tới ngày mới nhất
function scrollChartsToEnd() {
    for (const chart of document.querySelectorAll('.column-chart')) {
        chart.scrollLeft = chart.scrollWidth;
    }
}

// Mục "Tiến bộ từng bài"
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
        byId('progress-view').innerHTML = '<p class="muted">No training data yet.</p>';
        return;
    }

    byId('progress-view').innerHTML = progressHtml(exercise.id, exercise.kind);
    scrollChartsToEnd();
}
