let showingSettings = false;

let settingsMoveList = document.getElementById('setting-move-list');
let settingsMoveListLength = settingsMoveList.children.length;
let settingsMoveListTop = settingsMoveList.getBoundingClientRect().top;
let settingsMoveListBottom = settingsMoveList.getBoundingClientRect().bottom;

function toggleSettingMenu() {
    if (showingSettings) {
        changeBeatableMoves();
        
        document.getElementsByClassName("game").item(0).style.display = "flex";
        document.getElementsByClassName("settings").item(0).style.display = "none";
        document.getElementById("settings-button").innerText = "Add Moves";
    } else {
        document.getElementsByClassName("game").item(0).style.display = "none";
        document.getElementsByClassName("settings").item(0).style.display = "flex";
        document.getElementById("settings-button").innerText = "Return to the Game";
    }
    showingSettings = !showingSettings;
    settingsMoveListTop = settingsMoveList.getBoundingClientRect().top;
    settingsMoveListBottom = settingsMoveList.getBoundingClientRect().bottom;
}

function showMoveSet() {
    settingsMoveList.replaceChildren();

    for (let move of moves) {
        let moveItem = document.createElement('div');
        moveItem.classList.add('move-item');
        moveItem.id = moves.indexOf(move);

        let info = document.createElement('div');
        info.classList.add('move-item-info');

        let icon = document.createElement("span");
        icon.classList.add('move-item-icon');
        icon.innerHTML = move["icon"];

        let name = document.createElement("span");
        name.classList.add('move-item-name');
        name.innerText = move["name"];

        info.appendChild(icon);
        info.appendChild(name);

        moveItem.appendChild(info);


        let itemControls = document.createElement('div');
        itemControls.classList.add('item-controls');
        
        let grip = document.createElementNS("http://www.w3.org/2000/svg", "svg");
        grip.setAttribute('width', '32');
        grip.setAttribute('height', '32');
        grip.setAttribute('fill', 'currentColor');
        grip.setAttribute('class', 'bi bi-grip-vertical');
        grip.setAttribute('viewBox', '0 0 16 16');
        grip.setAttribute('onmousedown', 'startDragging(this)')

        const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
        path.setAttribute("d", "M7 2a1 1 0 1 1-2 0 1 1 0 0 1 2 0m3 0a1 1 0 1 1-2 0 1 1 0 0 1 2 0M7 5a1 1 0 1 1-2 0 1 1 0 0 1 2 0m3 0a1 1 0 1 1-2 0 1 1 0 0 1 2 0M7 8a1 1 0 1 1-2 0 1 1 0 0 1 2 0m3 0a1 1 0 1 1-2 0 1 1 0 0 1 2 0m-3 3a1 1 0 1 1-2 0 1 1 0 0 1 2 0m3 0a1 1 0 1 1-2 0 1 1 0 0 1 2 0m-3 3a1 1 0 1 1-2 0 1 1 0 0 1 2 0m3 0a1 1 0 1 1-2 0 1 1 0 0 1 2 0");

        grip.appendChild(path);
        itemControls.appendChild(grip);

        moveItem.appendChild(itemControls);

        settingsMoveList.appendChild(moveItem);
    }

    settingsMoveListTop = settingsMoveList.getBoundingClientRect().top;
    settingsMoveListBottom = settingsMoveList.getBoundingClientRect().bottom;
    settingsMoveListLength = settingsMoveList.children.length;
}

let selectedMoveItem;
let originalPosition;
let offsetY = 0;
let clientY;

let mouseAt = "middle";
let timer = null;

function startDragging(element) {
    if (selectedMoveItem !== element.parentElement.parentElement) {
        settingsMoveList.style.userSelect = 'none';
        selectedMoveItem = element.parentElement.parentElement;
        selectedMoveItem.style.zIndex = 1;
        offsetY = selectedMoveItem.getBoundingClientRect().top;
        originalPosition = Math.ceil((selectedMoveItem.offsetTop - settingsMoveListTop - 4) / 76);
    }
}

document.querySelector('.settings').addEventListener("mousemove", (event) => {
    if (selectedMoveItem !== undefined) {
        clientY = event.clientY;
        dragMoveItem();
    }
})

window.addEventListener("mouseup", (event) => {
    if (selectedMoveItem !== undefined) {

        selectedMoveItem.style.top = 0;
        selectedMoveItem.style.zIndex = '';
        selectedMoveItem = undefined;
        settingsMoveList.style.userSelect = '';
        mouseAt = "middle";
        setRunning(false);
    }
})

function dragMoveItem() {
    let coords = clientY - offsetY - 36;
    if (clientY < settingsMoveListTop) {
        settingsMoveList.insertBefore(selectedMoveItem, settingsMoveList.children[0]);
        selectedMoveItem.style.top = 0;
        settingsMoveList.scrollTop = 0;
    } else if (clientY > settingsMoveListBottom) {
        settingsMoveList.insertBefore(selectedMoveItem, settingsMoveList.children[settingsMoveListLength]);
        selectedMoveItem.style.top = 0;
        settingsMoveList.scrollTop = settingsMoveList.scrollHeight;
    } else {
        if (clientY < settingsMoveListTop + 76 && mouseAt !== "top") {
            mouseAt = "top";
            setRunning(true);
        } else if (clientY > settingsMoveListBottom - 76 && mouseAt !== "bottom") {
            mouseAt = "bottom";
            setRunning(true);
        } else if (clientY >= settingsMoveListTop + 76 && clientY <= settingsMoveListBottom - 76 && mouseAt !== "middle") {
            mouseAt = "middle";
            setRunning(false);
        }

        selectedMoveItem.style.top = coords + 'px';
        let coordsInside = selectedMoveItem.offsetTop - settingsMoveListTop - 4;
        if (coordsInside < 0) {
            selectedMoveItem.style.top = 0;
            coordsInside = 0;
        }
        if (coordsInside > (settingsMoveListLength - 1) * 76) {
            selectedMoveItem.style.top = 0;
            coordsInside = (settingsMoveListLength - 1) * 76;
        }
        let overlap = Math.ceil((coordsInside - 38) / 76);
        if (overlap !== originalPosition) {
            if (originalPosition < overlap) overlap++;
            settingsMoveList.insertBefore(selectedMoveItem, settingsMoveList.children[overlap]);
            selectedMoveItem.style.top = 0;
            if (mouseAt === "top" && selectedMoveItem.getBoundingClientRect().top - settingsMoveListTop < 0) settingsMoveList.scrollBy(0, -76);
            offsetY = selectedMoveItem.getBoundingClientRect().top;
            originalPosition = overlap;
            selectedMoveItem.style.top = clientY - offsetY - 38 + 'px';
        }
    }
}

function setRunning(shouldRun) {
    if (shouldRun) {
        timer = setInterval(() => {
            if (mouseAt === "top") {
                if (settingsMoveList.children[0] !== selectedMoveItem) {
                    offsetY += 10;
                } else {
                    selectedMoveItem.style.top = 0;
                    offsetY = selectedMoveItem.getBoundingClientRect().top;
                }
                settingsMoveList.scrollBy(0, -10);
            } else {
                if (settingsMoveList.children[settingsMoveListLength - 1] !== selectedMoveItem) {
                    offsetY -= 10;
                } else {
                    selectedMoveItem.style.top = 0;
                    offsetY = selectedMoveItem.getBoundingClientRect().top;
                }
                settingsMoveList.scrollBy(0, 10);
            }
            dragMoveItem();
        }, 10);
    } else {
        clearInterval(timer);
        timer = null;
    }
}

async function AddMove() {
    const res = await fetch('/api/moves/addMove', {
        method: 'POST',
        headers: {"Content-Type": "application/json"},
    });

    if (!res.ok) {
        throw new Error("Failed to load move.");
        return;
    }
    
    data = await res.json();
    moves.push(data);

    showMoveSet();
    
    settingsMoveList.scrollTop = settingsMoveList.scrollHeight;
}

window.addEventListener("resize", (event) => {
    settingsMoveListTop = settingsMoveList.getBoundingClientRect().top;
    settingsMoveListBottom = settingsMoveList.getBoundingClientRect().bottom;
})