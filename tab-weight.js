// =====================================================================
// tab-weight.js : tab "Cân nặng" (nhập, trung bình 7 ngày, biểu đồ)
// =====================================================================

let chartRange = 30;    // số ngày hiển thị, 0 = tất cả


// Danh sách [{ date, weight }] đã sắp xếp từ cũ đến mới
function weightList() {
    const list = [];
    for (const date of Object.keys(db.days).sort()) {
        if (db.days[date].weight) {
            list.push({ date: date, weight: db.days[date].weight });
        }
    }
    return list;
}

// Trung bình các lần cân trong 7 ngày tính đến "date". Không có thì trả về null.
function average7(date) {
    let sum   = 0;
    let count = 0;

    for (let i = 0; i < 7; i++) {
        const day = readDay(addDays(date, -i));
        if (day.weight) {
            sum   += day.weight;
            count += 1;
        }
    }

    if (count === 0) {
        return null;
    }
    return sum / count;
}

function saveWeight() {
    const weight = parseNumber(byId('weight-input').value);
    if (weight === null || weight === 0) {
        alert('Nhập cân nặng (kg).');
        return;
    }
    editDay(currentDate).weight = weight;
    saveDb();
    renderAll();
    showToast('Đã lưu cân nặng');
}

function deleteWeight(date) {
    if (!confirm('Xoá cân nặng ngày ' + shortDate(date) + '?')) {
        return;
    }
    delete editDay(date).weight;
    if (date === currentDate) {
        byId('weight-input').value = '';
    }
    saveDb();
    renderAll();
}

function saveWeightGoal() {
    const goal = parseNumber(byId('weight-goal').value);
    if (goal === null) {
        alert('Nhập cân nặng mục tiêu (0 = không đặt).');
        return;
    }
    db.settings.weightGoal = goal;
    saveDb();
    renderAll();
    showToast('Đã lưu mục tiêu');
}

function renderWeightStats() {
    const average = average7(currentDate);
    const goal    = db.settings.weightGoal;

    let averageText = '-';
    if (average !== null) {
        averageText = round1(average) + ' kg';
    }

    let goalText = '-';
    if (goal > 0 && average !== null) {
        const difference = round1(average - goal);
        if (difference === 0) {
            goalText = 'đã đạt';
        }
        else if (difference > 0) {
            goalText = 'cần giảm ' + difference + ' kg';
        }
        else {
            goalText = 'cần tăng ' + (-difference) + ' kg';
        }
    }

    byId('weight-stats').innerHTML =
          '<div class="line"><span>Trung bình 7 ngày</span><b>'  + averageText + '</b></div>'
        + '<div class="line"><span>So với mục tiêu</span><b>'    + goalText    + '</b></div>';
}

function renderChart() {
    const today = todayString();
    let list    = weightList();

    if (chartRange > 0) {
        const start = addDays(today, -(chartRange - 1));
        list        = list.filter(function (item) {
            return item.date >= start && item.date <= today;
        });
    }

    if (list.length === 0) {
        byId('weight-chart').innerHTML = '<p class="muted">Chưa có dữ liệu trong khoảng này.</p>';
        return;
    }

    // Khung vẽ
    const width  = 340;
    const height = 200;
    const left   = 36;
    const right  = 8;
    const top    = 10;
    const bottom = 22;

    // Mỗi điểm: số ngày tính từ lần cân đầu tiên
    const firstDate = list[0].date;
    const points    = list.map(function (item) {
        const offset = Math.round((stringToDate(item.date) - stringToDate(firstDate)) / 86400000);
        return { offset: offset, weight: item.weight, average: average7(item.date) };
    });
    const lastOffset = points[points.length - 1].offset;

    // Giới hạn trục cân nặng
    const goal   = db.settings.weightGoal;
    const values = [];
    for (const point of points) {
        values.push(point.weight, point.average);
    }
    if (goal > 0) {
        values.push(goal);
    }
    const min = Math.min.apply(null, values) - 0.5;
    const max = Math.max.apply(null, values) + 0.5;

    function x(offset) {
        if (lastOffset === 0) {
            return (left + width - right) / 2;
        }
        return left + offset / lastOffset * (width - left - right);
    }

    function y(weight) {
        return top + (max - weight) / (max - min) * (height - top - bottom);
    }

    let svg = '<svg viewBox="0 0 ' + width + ' ' + height + '">';

    // 3 đường lưới ngang
    for (const value of [min, (min + max) / 2, max]) {
        svg += '<line class="grid" x1="' + left + '" x2="' + (width - right) + '" y1="' + y(value) + '" y2="' + y(value) + '"/>'
             + '<text x="0" y="' + (y(value) + 4) + '">' + round1(value) + '</text>';
    }

    if (goal > 0) {
        svg += '<line class="goal" x1="' + left + '" x2="' + (width - right) + '" y1="' + y(goal) + '" y2="' + y(goal) + '"/>';
    }

    let averageLine = '';
    for (const point of points) {
        svg         += '<circle cx="' + x(point.offset) + '" cy="' + y(point.weight) + '" r="3"/>';
        averageLine += x(point.offset) + ',' + y(point.average) + ' ';
    }
    svg += '<polyline class="average" points="' + averageLine + '"/>';

    // Ngày đầu và ngày cuối
    svg += '<text x="' + left + '" y="' + (height - 4) + '">' + shortDate(firstDate) + '</text>';
    if (lastOffset > 0) {
        svg += '<text text-anchor="end" x="' + (width - right) + '" y="' + (height - 4) + '">'
             + shortDate(list[list.length - 1].date) + '</text>';
    }

    svg += '</svg>';
    byId('weight-chart').innerHTML = svg;
}

function renderWeightHistory() {
    const list = weightList().reverse();
    let html   = '';

    for (const item of list) {
        html += '<div class="line">'
             +      '<span>' + shortDate(item.date) + '/' + item.date.slice(0, 4) + '</span>'
             +      '<span><b>' + item.weight + ' kg</b> '
             +          '<button class="small danger" data-action="delete-weight" data-date="' + item.date + '">Xoá</button>'
             +      '</span>'
             +  '</div>';
    }

    if (html === '') {
        html = '<p class="muted">Chưa có lần cân nào.</p>';
    }

    byId('weight-history').innerHTML = html;
}

function renderWeight() {
    const day = readDay(currentDate);

    setInput('weight-input', day.weight || '');
    setInput('weight-goal', db.settings.weightGoal || '');

    for (const button of document.querySelectorAll('#range-buttons button')) {
        button.classList.toggle('active', Number(button.dataset.range) === chartRange);
    }

    renderWeightStats();
    renderChart();
    renderWeightHistory();
}

function setupWeight() {
    byId('weight-save').addEventListener('click', saveWeight);
    byId('weight-goal-save').addEventListener('click', saveWeightGoal);

    byId('range-buttons').addEventListener('click', function (event) {
        if (event.target.dataset.range !== undefined) {
            chartRange = Number(event.target.dataset.range);
            renderWeight();
        }
    });

    byId('weight-history').addEventListener('click', function (event) {
        if (event.target.dataset.action === 'delete-weight') {
            deleteWeight(event.target.dataset.date);
        }
    });
}
