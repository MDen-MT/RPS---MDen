let showingSettings = false;

let settingsMoveList = document.getElementById('setting-move-list');
let settingsMoveListLength = settingsMoveList.children.length;
let settingsMoveListTop = settingsMoveList.getBoundingClientRect().top;
let settingsMoveListBottom = settingsMoveList.getBoundingClientRect().bottom;

function toggleSettingMenu() {
    if (showingSettings) {
        if (moves.length % 2 !== 1) {
            alert("Can't have even count of moves.\nAdd or remove move.");
        } else {
            loadMoves()
            changeBeatableMoves();
            
            document.getElementsByClassName("game").item(0).style.display = "flex";
            document.getElementsByClassName("settings").item(0).style.display = "none";
            document.getElementById("settings-button").innerText = "Add Moves";
            showingSettings = !showingSettings;
        }
    } else {
        document.getElementsByClassName("game").item(0).style.display = "none";
        document.getElementsByClassName("settings").item(0).style.display = "flex";
        document.getElementById("settings-button").innerText = "Return to the Game";
        updateSettingsMoveList();
        showingSettings = !showingSettings;
    }
}

function showMoveSet() {
    settingsMoveList.replaceChildren();

    for (let move of moves) {
        let moveItem = document.createElement('div');
        moveItem.classList.add('move-item');

        let info = document.createElement('div');
        info.classList.add('move-item-info');

        let icon = document.createElement("input");
        icon.classList.add('move-item-icon');
        icon.setAttribute('name', 'move_icon');
        icon.setAttribute('size', '1');
        let emoji = move["icon"].replace(/&#(\d+);/g, (_, code) =>
            String.fromCodePoint(Number(code))
        );
        icon.value = emoji;

        let name = document.createElement("input");
        name.classList.add('move-item-name');
        name.setAttribute('name', 'move_name');
        name.setAttribute('size', '10');
        name.value = move['name'];

        info.appendChild(icon);
        info.appendChild(name);

        moveItem.appendChild(info);


        let itemControls = document.createElement('div');
        itemControls.classList.add('item-controls');

        let addMoveButton = document.createElement('button');
        addMoveButton.classList.add('remove-move');
        addMoveButton.innerText = "-";
        addMoveButton.setAttribute("onclick", "removeMove(this)");
        itemControls.appendChild(addMoveButton);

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

    updateSettingsMoveList();
}

let selectedMoveItem;
let position;
let offsetY = 0;
let clientY;

let mouseAt = "middle";
let timer = null;

function startDragging(element) {
    if (selectedMoveItem !== element.parentElement.parentElement) {
        settingsMoveList.style.userSelect = 'none';
        selectedMoveItem = element.parentElement.parentElement;
        selectedMoveItem.classList.add('active');
        offsetY = selectedMoveItem.getBoundingClientRect().top;
        position = Math.ceil((selectedMoveItem.offsetTop - settingsMoveListTop - 4) / 76);
    }
}

document.querySelector('.settings').addEventListener("mousemove", (event) => {
    if (selectedMoveItem !== undefined) {
        clientY = event.clientY;
        dragMoveItem();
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
        if (overlap !== position) {
            if (position < overlap) overlap++;
            settingsMoveList.insertBefore(selectedMoveItem, settingsMoveList.children[overlap]);
            selectedMoveItem.style.top = 0;
            if (mouseAt === "top" && selectedMoveItem.getBoundingClientRect().top - settingsMoveListTop < 0) settingsMoveList.scrollBy(0, -76);
            offsetY = selectedMoveItem.getBoundingClientRect().top;
            position = overlap;
            selectedMoveItem.style.top = clientY - offsetY - 38 + 'px';
        }
    }
}

window.addEventListener("mouseup", (event) => {
    if (selectedMoveItem !== undefined) {
        changeMovePosition(selectedMoveItem, position);
        selectedMoveItem.style.top = 0;
        selectedMoveItem.classList.remove('active');
        selectedMoveItem = undefined;
        settingsMoveList.style.userSelect = '';
        mouseAt = "middle";
        setRunning(false);
    }
})

async function changeMovePosition(move, position) {
    let name = move.querySelector(".move-item-name").value
    const res = await fetch('/api/moves/changeMovePosition', {
        method: 'POST',
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({move: name, position: position}),
    });

    if (!res.ok) {
        throw new Error("Failed to change position of a move.");
        return;
    }
    
    loadMoves();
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

async function addMove() {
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

async function removeMove(button) {
    if (moves.length <= 3) {
        alert("Can't have less than 3 moves!");
    } else {
        let move = button.parentElement.parentElement;
        let name = move.querySelector(".move-item-name").value;
        const res = await fetch('/api/moves/removeMove', {
            method: 'POST',
            headers: {"Content-Type": "application/json"},
            body: JSON.stringify({move: name}),
        });

        if (!res.ok) {
            throw new Error("Failed to remove move.");
            return;
        }

        move.remove();
        moves = moves.filter(item => Object.values(item)[0] !== name);

        showMoveSet();
    }
}

document.addEventListener('change', (event) => {
    let element = event.target;
    if (element.matches('.move-item-name')) {
        let moveItem = element.parentElement.parentElement;
        let index = Array.from(settingsMoveList.children).indexOf(moveItem);
        let name = element.value.toLowerCase();
        element.value = name;
        renameMove(name, index);
    }
    if (element.matches('.move-item-icon')) {
        let moveItem = element.parentElement.parentElement;
        let index = Array.from(settingsMoveList.children).indexOf(moveItem);
        let emoji = element.value.replace(/&#(\d+);/g, (_, code) =>
            String.fromCodePoint(Number(code))
        );
        element.value = emoji;
        changeMoveIcon(emoji, index);
    }
})

async function renameMove(name, index) {
    const res = await fetch('/api/moves/renameMove', {
        method: 'POST',
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({name: name, index: index}),
    });

    if (!res.ok) {
        throw new Error("Failed to remove move.");
        return;
    }

    moves[index]["name"] = name;
}

async function changeMoveIcon(icon, index) {
    const res = await fetch('/api/moves/changeMoveIcon', {
        method: 'POST',
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({icon: icon, index: index}),
    });

    if (!res.ok) {
        throw new Error("Failed to remove move.");
        return;
    }

    moves[index]["icon"] = icon;
}

function updateSettingsMoveList() {
    settingsMoveListLength = settingsMoveList.children.length;
    settingsMoveListTop = settingsMoveList.getBoundingClientRect().top;
    settingsMoveListBottom = settingsMoveList.getBoundingClientRect().bottom;
}

window.addEventListener("resize", (event) => {
    updateSettingsMoveList();
})