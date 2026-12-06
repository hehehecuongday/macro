// =====================================================================
// tab-food.js : tab "Ăn" (nhật ký ăn, đổi món, chép ngày cũ, kho món)
// =====================================================================

let swapOpenId    = null;   // dòng đang mở ô "Đổi"
let editingFoodId = null;   // món đang sửa trong kho


// ---------- Nhật ký ăn ----------

function swapGroupOf(foodId) {
    return SWAP_GROUPS.find(function (group) {
        return group[foodId] !== undefined;
    });
}

function swapBoxHtml(entry) {
    const group = swapGroupOf(entry.foodId);
    let options = '<option value="">-- Choose a replacement --</option>';

    for (const foodId in group) {
        const food = findFood(foodId);
        if (food && foodId !== entry.foodId) {
            const amount = Math.round(entry.amount * group[foodId] / group[entry.foodId]);
            options     += '<option value="' + foodId + '">'
                         + escapeHtml(food.name) + ' - ' + amount + ' g</option>';
        }
    }

    return '<select class="swap-select" data-id="' + entry.id + '">' + options + '</select>';
}

function entryHtml(entry) {
    const macro = entryMacro(entry);

    let swapButton = '';
    if (swapGroupOf(entry.foodId)) {
        swapButton = '<button class="small" data-action="swap" data-id="' + entry.id + '">Swap</button>';
    }

    let swapBox = '';
    if (swapOpenId === entry.id) {
        swapBox = swapBoxHtml(entry);
    }

    return '<div class="item">'
         +     '<div class="item-top">'
         +         '<b>' + escapeHtml(entry.name) + '</b>'
         +         '<span>' + Math.round(macro.kcal) + ' kcal</span>'
         +     '</div>'
         +     '<div class="muted">P ' + round1(macro.p) + ' · F ' + round1(macro.f) + ' · C ' + round1(macro.c) + '</div>'
         +     '<div class="item-actions">'
         +         '<input class="amount-input" inputmode="decimal" data-id="' + entry.id + '" value="' + entry.amount + '">'
         +         '<span class="unit">' + escapeHtml(unitLabel(entry.unit)) + '</span>'
         +         swapButton
         +         '<button class="small danger" data-action="delete-entry" data-id="' + entry.id + '">Delete</button>'
         +     '</div>'
         +     swapBox
         + '</div>';
}

function renderMeals() {
    const day = readDay(currentDate);
    let html  = '';

    for (const mealKey in MEAL_NAMES) {
        const entries = day.meals.filter(function (entry) {
            return entry.meal === mealKey;
        });

        if (entries.length > 0) {
            html += '<h3>' + MEAL_NAMES[mealKey] + ' · ' + Math.round(sumMacro(entries).kcal) + ' kcal</h3>';
            for (const entry of entries) {
                html += entryHtml(entry);
            }
        }
    }

    if (html === '') {
        html = '<p class="muted">No food logged for this day.</p>';
    }

    const total = sumMacro(day.meals);
    byId('food-total').textContent = Math.round(total.kcal) + ' kcal · P ' + round1(total.p)
                                   + ' · F ' + round1(total.f) + ' · C ' + round1(total.c);
    byId('meal-list').innerHTML    = html;
}

function addDailyMenu() {
    if (readDay(currentDate).meals.length > 0) {
        if (!confirm('This day already has food. Add the whole menu anyway?')) {
            return;
        }
    }

    const day     = editDay(currentDate);
    const missing = [];

    for (const item of DAILY_MENU) {
        const food = findFood(item.foodId);
        if (food) {
            day.meals.push(makeEntry(food, item.amount, ''));
        }
        else {
            missing.push(item.foodId);
        }
    }

    saveDb();
    renderAll();

    if (missing.length > 0) {
        alert('Missing from the food library (deleted): ' + missing.join(', '));
    }
}

function addEntry() {
    const food   = findFood(byId('add-food').value);
    const amount = parseNumber(byId('add-amount').value);

    if (!food) {
        alert('No food selected.');
        return;
    }
    if (amount === null || amount === 0) {
        alert('Enter an amount greater than 0.');
        return;
    }

    editDay(currentDate).meals.push(makeEntry(food, amount, byId('add-meal').value));
    saveDb();
    renderAll();
    showToast('Added ' + food.name);
}

// Bớt hoặc trả lại 1 quả trứng, tuỳ trong ngày có thịt đỏ / đùi gà hay không
function syncEgg(day) {
    const needReduce = day.meals.some(function (entry) {
        return EGG_REDUCE_FOODS.includes(entry.foodId);
    });

    const egg = day.meals.find(function (entry) {
        return entry.foodId === EGG_FOOD_ID;
    });

    if (!egg) {
        day.eggReduced = false;
        return;
    }

    if (needReduce && !day.eggReduced && egg.amount >= 1) {
        egg.amount    -= 1;
        day.eggReduced = true;
        showToast('Removed 1 egg');
    }
    else if (!needReduce && day.eggReduced) {
        egg.amount    += 1;
        day.eggReduced = false;
        showToast('Put 1 egg back');
    }
}

function swapEntry(entryId, newFoodId) {
    const day   = editDay(currentDate);
    const index = day.meals.findIndex(function (entry) {
        return entry.id === entryId;
    });
    const old   = day.meals[index];
    const group = swapGroupOf(old.foodId);
    const food  = findFood(newFoodId);

    const amount      = Math.round(old.amount * group[newFoodId] / group[old.foodId]);
    day.meals[index]  = makeEntry(food, amount, old.meal);
    swapOpenId        = null;

    syncEgg(day);
    saveDb();
    renderAll();
}

function deleteEntry(entryId) {
    const day = editDay(currentDate);
    day.meals = day.meals.filter(function (entry) {
        return entry.id !== entryId;
    });

    if (day.eggReduced) {
        syncEgg(day);
    }

    saveDb();
    renderAll();
}

function changeAmount(entryId, text) {
    const amount = parseNumber(text);
    const entry  = editDay(currentDate).meals.find(function (item) {
        return item.id === entryId;
    });

    if (amount === null) {
        alert('Invalid amount.');
    }
    else {
        entry.amount = amount;
        saveDb();
    }
    renderAll();
}

function copyDay() {
    const fromDate = byId('copy-date').value;
    const mealKey  = byId('copy-meal').value;

    if (!fromDate) {
        alert('Pick the date to copy from.');
        return;
    }
    if (fromDate === currentDate) {
        alert('That is the date you are viewing.');
        return;
    }

    const source  = readDay(fromDate);
    const entries = source.meals.filter(function (entry) {
        return mealKey === 'all' || entry.meal === mealKey;
    });

    if (entries.length === 0) {
        alert('That day has no food to copy.');
        return;
    }

    const day = editDay(currentDate);
    for (const entry of entries) {
        day.meals.push(Object.assign({}, entry, { id: newId() }));
    }
    if (mealKey === 'all' && source.eggReduced) {
        day.eggReduced = true;
    }

    saveDb();
    renderAll();
    showToast('Copied ' + entries.length + ' item(s)');
}


// ---------- Kho món ----------

function isPortionUnit(unit) {
    return PORTION_UNITS.includes(unit);
}

// Các món khớp ô tìm kiếm, gom theo nhóm: [{ title, foods }]
function foodsByGroup(query) {
    const result = [];

    for (const key in FOOD_GROUPS) {
        const foods = db.foods.filter(function (food) {
            return food.group === key && matchSearch(food.name, query);
        });
        if (foods.length > 0) {
            result.push({ title: FOOD_GROUPS[key], foods: foods });
        }
    }

    return result;
}

function renderFoodSelect() {
    const select   = byId('add-food');
    const selected = select.value;
    let options    = '';

    for (const group of foodsByGroup(byId('add-search').value)) {
        options += '<optgroup label="' + group.title + '">';
        for (const food of group.foods) {
            options += '<option value="' + food.id + '">' + escapeHtml(food.name) + ' (' + unitLabel(food.unit) + ')</option>';
        }
        options += '</optgroup>';
    }

    if (options === '') {
        options = '<option value="">No food found</option>';
    }
    select.innerHTML = options;

    // Giữ món đang chọn nếu nó vẫn còn trong danh sách
    for (const option of select.options) {
        if (option.value === selected) {
            select.value = selected;
        }
    }
}

function renderFoodList() {
    let html = '';

    for (const group of foodsByGroup(byId('lib-search').value)) {
        html += '<h3>' + group.title + '</h3>';

        for (const food of group.foods) {
            let basis = '100 g';
            let extra = '';
            if (isPortionUnit(food.unit)) {
                basis = '1 ' + unitLabel(food.unit);
            }
            else if (food.unit !== 'g') {
                extra = ' · 1 ' + unitLabel(food.unit) + ' = ' + food.gramsPerUnit + ' g';
            }

            html += '<div class="item">'
                 +      '<b>' + escapeHtml(food.name) + '</b>'
                 +      '<div class="muted">' + basis + ': P ' + food.p + ' · F ' + food.f + ' · C ' + food.c + extra + '</div>'
                 +      '<div class="item-actions">'
                 +          '<button class="small" data-action="edit-food" data-id="' + food.id + '">Edit</button>'
                 +          '<button class="small danger" data-action="delete-food" data-id="' + food.id + '">Delete</button>'
                 +      '</div>'
                 +  '</div>';
        }
    }

    if (html === '') {
        html = '<p class="muted">No food found.</p>';
    }

    byId('food-list').innerHTML = html;
}

// Chọn món đếm theo quả / hộp thì mặc định 1, theo gram thì mặc định 100
function setDefaultAmount() {
    const food = findFood(byId('add-food').value);
    if (!food) {
        return;
    }
    if (food.unit === 'g') {
        byId('add-amount').value = 100;
    }
    else {
        byId('add-amount').value = 1;
    }
    byId('add-unit').textContent = unitLabel(food.unit);
}

// Ẩn / hiện ô "1 đơn vị nặng" và đổi tiêu đề theo đơn vị
function updateGramsField() {
    const unit = byId('food-unit').value;
    byId('food-grams-row').hidden = (unit === 'g' || isPortionUnit(unit));

    if (isPortionUnit(unit)) {
        byId('food-basis').textContent = 'Macros per 1 ' + unitLabel(unit) + ':';
    }
    else {
        byId('food-basis').textContent = 'Macros per 100 g:';
    }
}

function clearFoodForm() {
    editingFoodId                   = null;
    byId('food-name').value         = '';
    byId('food-unit').value         = 'g';
    byId('food-group').value        = 'khac';
    byId('food-grams').value        = '';
    byId('food-p').value            = '';
    byId('food-f').value            = '';
    byId('food-c').value            = '';
    byId('food-save').textContent   = 'Add to library';
    byId('food-cancel').hidden      = true;
    updateGramsField();
}

function editFood(foodId) {
    const food                    = findFood(foodId);
    editingFoodId                 = foodId;
    byId('food-name').value       = food.name;
    byId('food-unit').value       = food.unit;
    byId('food-group').value      = food.group;
    byId('food-grams').value      = food.gramsPerUnit;
    byId('food-p').value          = food.p;
    byId('food-f').value          = food.f;
    byId('food-c').value          = food.c;
    byId('food-save').textContent = 'Save changes';
    byId('food-cancel').hidden    = false;
    updateGramsField();
    byId('food-form').scrollIntoView({ behavior: 'smooth' });
}

function saveFood() {
    const name = byId('food-name').value.trim();
    const unit = byId('food-unit').value;
    const p    = parseNumber(byId('food-p').value);
    const f    = parseNumber(byId('food-f').value);
    const c    = parseNumber(byId('food-c').value);

    let gramsPerUnit = 1;
    if (isPortionUnit(unit)) {
        gramsPerUnit = 100;     // để p, f, c chính là macro của 1 phần
    }
    else if (unit !== 'g') {
        gramsPerUnit = parseNumber(byId('food-grams').value);
    }

    if (name === '') {
        alert('Enter a food name.');
        return;
    }
    if (p === null || f === null || c === null) {
        alert('Enter protein, fat and carb (0 if none).');
        return;
    }
    if (!gramsPerUnit) {
        alert('Enter how many grams 1 ' + unitLabel(unit) + ' weighs.');
        return;
    }

    const values = {
        name:         name,
        group:        byId('food-group').value,
        unit:         unit,
        gramsPerUnit: gramsPerUnit,
        p:            p,
        f:            f,
        c:            c
    };

    if (editingFoodId) {
        Object.assign(findFood(editingFoodId), values);
    }
    else {
        db.foods.push(Object.assign({ id: newId() }, values));
    }

    saveDb();
    clearFoodForm();
    renderAll();
    setDefaultAmount();
    showToast('Food saved');
}

function deleteFood(foodId) {
    const food = findFood(foodId);
    if (!confirm('Delete "' + food.name + '" from the library? Past logs stay unchanged.')) {
        return;
    }

    db.foods = db.foods.filter(function (item) {
        return item.id !== foodId;
    });

    saveDb();
    clearFoodForm();
    renderAll();
    setDefaultAmount();
}

function renderFood() {
    renderMeals();
    renderFoodSelect();
    renderFoodList();
}

function setupFood() {
    byId('menu-add').addEventListener('click', addDailyMenu);
    byId('add-button').addEventListener('click', addEntry);
    byId('add-food').addEventListener('change', setDefaultAmount);
    byId('copy-button').addEventListener('click', copyDay);
    byId('food-unit').addEventListener('change', updateGramsField);
    byId('food-save').addEventListener('click', saveFood);
    byId('food-cancel').addEventListener('click', clearFoodForm);
    byId('lib-search').addEventListener('input', renderFoodList);

    byId('add-search').addEventListener('input', function () {
        const before = byId('add-food').value;
        byId('add-food').selectedIndex = -1;    // để chọn món khớp đầu tiên
        renderFoodSelect();
        if (byId('add-food').value !== before) {
            setDefaultAmount();
        }
    });

    let groupOptions = '';
    for (const key in FOOD_GROUPS) {
        groupOptions += '<option value="' + key + '">' + FOOD_GROUPS[key] + '</option>';
    }
    byId('food-group').innerHTML = groupOptions;

    byId('meal-list').addEventListener('click', function (event) {
        const action = event.target.dataset.action;
        const id     = event.target.dataset.id;

        if (action === 'delete-entry') {
            deleteEntry(id);
        }
        else if (action === 'swap') {
            if (swapOpenId === id) {
                swapOpenId = null;
            }
            else {
                swapOpenId = id;
            }
            renderMeals();
        }
    });

    byId('meal-list').addEventListener('change', function (event) {
        const target = event.target;

        if (target.classList.contains('amount-input')) {
            changeAmount(target.dataset.id, target.value);
        }
        else if (target.classList.contains('swap-select') && target.value !== '') {
            swapEntry(target.dataset.id, target.value);
        }
    });

    byId('food-list').addEventListener('click', function (event) {
        const action = event.target.dataset.action;
        const id     = event.target.dataset.id;

        if (action === 'edit-food') {
            editFood(id);
        }
        else if (action === 'delete-food') {
            deleteFood(id);
        }
    });

    renderFoodSelect();
    setDefaultAmount();
    clearFoodForm();
}
