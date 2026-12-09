// =====================================================================
// app.js : khởi động app, chuyển tab, chuyển ngày
// =====================================================================

let lastToday = todayString();

function renderAll() {
    byId('date-input').value = currentDate;

    if (currentDate === todayString()) {
        byId('date-today').textContent = 'Today';
    }
    else {
        byId('date-today').textContent = 'Back to today';
    }

    renderToday();
    renderFood();
    renderActivity();
    renderWeight();
    renderTrain();
}

function setDate(dateText) {
    // Bỏ focus để các ô nhập được cập nhật theo ngày mới
    document.activeElement.blur();

    currentDate = dateText;
    swapOpenId  = null;
    clearCardioForm();
    leaveSession();
    renderAll();
}

function showTab(name) {
    if (name !== 'train') {
        leaveSession();
    }
    for (const section of document.querySelectorAll('.tab')) {
        section.hidden = (section.id !== 'tab-' + name);
    }
    for (const button of document.querySelectorAll('nav button')) {
        button.classList.toggle('active', button.dataset.tab === name);
    }
    window.scrollTo(0, 0);
    scrollChartsToEnd();
}

function setupNavigation() {
    document.querySelector('nav').addEventListener('click', function (event) {
        const button = event.target.closest('button');
        if (button && button.dataset.tab) {
            showTab(button.dataset.tab);
        }
    });

    byId('date-prev').addEventListener('click', function () {
        setDate(addDays(currentDate, -1));
    });

    byId('date-next').addEventListener('click', function () {
        setDate(addDays(currentDate, 1));
    });

    byId('date-today').addEventListener('click', function () {
        setDate(todayString());
    });

    byId('date-input').addEventListener('change', function (event) {
        if (event.target.value) {
            setDate(event.target.value);
        }
    });

    // Mở lại app vào ngày hôm sau thì tự nhảy sang ngày mới
    document.addEventListener('visibilitychange', function () {
        const today = todayString();
        if (!document.hidden && today !== lastToday) {
            if (currentDate === lastToday) {
                setDate(today);
            }
            lastToday = today;
        }
    });
}

function start() {
    loadDb();
    setupNavigation();
    setupToday();
    setupFood();
    setupActivity();
    setupWeight();
    setupTrain();
    byId('copy-date').value = addDays(currentDate, -1);
    renderAll();
    showTab('today');
    setupTimer();

    // Cho phép mở app khi không có mạng
    if ('serviceWorker' in navigator) {
        navigator.serviceWorker.register('sw.js');
    }

    // Xin trình duyệt giữ dữ liệu lâu dài
    if (navigator.storage && navigator.storage.persist) {
        navigator.storage.persist();
    }
}

start();
