let moves = [];
let currentMove = 0;
let cpuMove = '';

async function loadMoves() {
    const res = await fetch('/api/moves');
    if (!res.ok) throw new Error("Failed to load moves.");

    moves = await res.json();
    changeMove(0);
    await nextCPUMove();
}

function changeMove(way) {
    currentMove=(currentMove+way)%moves.length;
    if (currentMove<0) {
        currentMove = moves.length+currentMove;
    }

    document.getElementById('player-move-name').innerText = moves[currentMove]["name"];
    document.getElementById('player-move-icon').innerHTML = moves[currentMove]["icon"];

    changeBeatableMoves();
}

function changeBeatableMoves() {
    document.getElementsByClassName('can-beat').item(0).replaceChildren();

    for (let i=1; i<=moves.length/2; i++) {
        let container = document.createElement('div');
        container.classList.add('beatable-move');

        let index = currentMove-i;
        if (index<0) index = moves.length+index;

        let name = document.createElement("span");
        name.classList.add('beatable-move-name');
        name.innerText = moves[index]["name"]

        let icon = document.createElement("span");
        icon.classList.add('beatable-move-icon');
        icon.innerHTML = moves[index]["icon"]

        container.appendChild(name);
        container.appendChild(icon);

        document.getElementsByClassName('can-beat').item(0).appendChild(container);
    }
}

async function nextCPUMove() {
    const res = await fetch('/api/generateCPUMove');
    if (!res.ok) throw new Error("Failed to load moves.");
    
    const data = await res.json();
    cpuMove = data;
    document.getElementById('cpu-move-sha-next').innerText = cpuMove;
}

async function play() {
    const res = await fetch('/api/play', {
        method: 'POST',
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({PlayerMove: currentMove, CPUMove: cpuMove}),
    });

    if (!res.ok) {
        throw new Error("Unknown move.");
        return;
    }

    const data = await res.json();

    document.getElementsByClassName('outcome').item(0).innerText = data.outcome;

    changeCPUMove(data.cpuMove, data.cpuKey);
    await nextCPUMove();
}

function changeCPUMove(data, key) {
    document.getElementById('cpu-move-name').innerText = data.name;
    document.getElementById('cpu-move-icon').innerHTML = data.icon;
    
    document.getElementById('played-move').style.display = "flex";
    document.getElementById('cpu-move-sha').innerHTML = cpuMove;
    document.getElementById('cpu-move-key').innerHTML = key;
}

window.addEventListener('beforeunload', (event) => {
    fetch("/api/removeCPUMove", {
        method: 'POST',
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({move: cpuMove}),
        keepalive: true
    })
});

loadMoves();