// =====================================================================
// drag.js : giữ tay cầm (≡) rồi kéo lên / xuống để đổi thứ tự
//
// HTML cần có:
//   <div class="drag-list">
//       <div class="drag-block" data-key="..."> <span class="drag-handle">≡</span> ... </div>
//   </div>
// Khi thả tay, gọi onDrop(list, keys), keys là các data-key theo thứ tự mới.
//
// Cách làm: khối đang kéo đứng yên trong trang, các khối bên cạnh
// được chuyển qua phía bên kia của nó.
// =====================================================================

const SCROLL_TOP    = 110;   // ngón tay cách mép trên dưới mức này thì cuộn lên
const SCROLL_BOTTOM = 130;   // tương tự với mép dưới
const SCROLL_STEP   = 8;     // số pixel mỗi lần cuộn

let drag = null;             // thông tin lần kéo đang diễn ra

function middleOf(element) {
    const box = element.getBoundingClientRect();
    return box.top + box.height / 2;
}

function blockKeys(list) {
    return Array.from(list.children).map(function (block) {
        return block.dataset.key;
    });
}

// Gọi khi chạm vào màn hình (sự kiện pointerdown)
function startDrag(event, onDrop) {
    const handle = event.target.closest('.drag-handle');
    if (!handle || drag) {
        return;
    }
    event.preventDefault();
    document.activeElement.blur();

    const block   = handle.closest('.drag-block');
    const list    = block.parentElement;
    const oldKeys = blockKeys(list);

    // Thu gọn danh sách cho dễ kéo, cố giữ tay cầm ở yên dưới ngón tay
    const topBefore = handle.getBoundingClientRect().top;
    list.classList.add('sorting');
    block.classList.add('dragging');
    window.scrollBy(0, handle.getBoundingClientRect().top - topBefore);

    drag = {
        block:      block,
        list:       list,
        handle:     handle,
        oldKeys:    oldKeys,
        onDrop:     onDrop,
        pointerId:  event.pointerId,
        startY:     event.clientY,
        pointerY:   event.clientY,
        grabOffset: event.clientY - middleOf(block),    // ngón tay lệch giữa khối bao nhiêu
        moved:      false,
        timer:      setInterval(autoScroll, 16)
    };

    window.addEventListener('pointermove',   moveDrag);
    window.addEventListener('pointerup',     endDrag);
    window.addEventListener('pointercancel', endDrag);
}

function moveDrag(event) {
    if (event.pointerId !== drag.pointerId) {
        return;
    }
    drag.pointerY = event.clientY;
    if (Math.abs(drag.pointerY - drag.startY) > 8) {
        drag.moved = true;
    }
    if (drag.moved) {
        reorder();
    }
}

// Mép khối đang kéo vượt quá giữa khối bên cạnh thì đổi chỗ
function reorder() {
    const block = drag.block;
    const list  = drag.list;
    const half  = block.getBoundingClientRect().height / 2;
    const y     = drag.pointerY - drag.grabOffset;    // vị trí giữa khối theo ngón tay

    // Kéo lên: đưa khối phía trên xuống dưới
    let previous = block.previousElementSibling;
    while (previous && y - half < middleOf(previous)) {
        list.insertBefore(previous, block.nextSibling);
        previous = block.previousElementSibling;
    }

    // Kéo xuống: đưa khối phía dưới lên trên
    let next = block.nextElementSibling;
    while (next && y + half > middleOf(next)) {
        list.insertBefore(next, block);
        next = block.nextElementSibling;
    }
}

// Giữ ngón tay gần mép màn hình thì trang tự cuộn
function autoScroll() {
    if (!drag.moved) {
        return;
    }
    if (drag.pointerY < SCROLL_TOP) {
        window.scrollBy(0, -SCROLL_STEP);
        reorder();
    }
    else if (drag.pointerY > window.innerHeight - SCROLL_BOTTOM) {
        window.scrollBy(0, SCROLL_STEP);
        reorder();
    }
}

function endDrag(event) {
    if (event.pointerId !== drag.pointerId) {
        return;
    }
    window.removeEventListener('pointermove',   moveDrag);
    window.removeEventListener('pointerup',     endDrag);
    window.removeEventListener('pointercancel', endDrag);
    clearInterval(drag.timer);

    const finished = drag;
    drag = null;

    // Mở lại danh sách, giữ khối vừa thả ở gần chỗ cũ trên màn hình
    const topBefore = finished.handle.getBoundingClientRect().top;
    finished.list.classList.remove('sorting');
    finished.block.classList.remove('dragging');
    window.scrollBy(0, finished.handle.getBoundingClientRect().top - topBefore);

    const keys = blockKeys(finished.list);
    if (keys.join() !== finished.oldKeys.join()) {
        finished.onDrop(finished.list, keys);
    }
}
