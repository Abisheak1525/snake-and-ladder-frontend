// Game State
let currentPlayer = 1;
let player1Position = 0;
let player2Position = 0;
let isRolling = false;

// API URL - update this to your backend URL
const API_URL = "https://snake-and-ladder-backend-y9mr.onrender.com/SnakeAndLadder/Roll-Dice";
// Or use local: const API_URL = "http://localhost:8080/SnakeAndLadder/Roll-Dice";

// Snakes and Ladders mapping (position -> new position) - from your backend
const snakes = {
    34: 3,
    45: 31,
    65: 4,
    79: 51,
    97: 78
};

const ladders = {
    14: 35,
    25: 59,
    56: 76,
    29: 89
};

// Initialize board
function initBoard() {
    const board = document.getElementById('board');
    board.innerHTML = '';
    
    // Create 100 cells (bottom to top, alternating direction)
    for (let row = 9; row >= 0; row--) {
        for (let col = 0; col < 10; col++) {
            let cellNum;
            if (row % 2 === 0) {
                cellNum = row * 10 + col + 1;
            } else {
                cellNum = row * 10 + (10 - col);
            }
            
            const cell = document.createElement('div');
            cell.className = 'cell';
            cell.id = `cell-${cellNum}`;
            cell.innerHTML = `<span class="cell-number">${cellNum}</span>`;
            
            // Mark snakes and ladders
            if (snakes[cellNum]) {
                cell.classList.add('snake');
            } else if (ladders[cellNum]) {
                cell.classList.add('ladder');
            }
            
            board.appendChild(cell);
        }
    }
    
    updatePlayerPositions();
}

// Update player tokens on board
function updatePlayerPositions() {
    // Remove existing tokens
    document.querySelectorAll('.player-token').forEach(token => token.remove());
    
    // Add Player 1 token (add 1 since backend uses 0-99)
    const pos1Cell = document.getElementById(`cell-${player1Position + 1}`);
    if (pos1Cell) {
        const token1 = document.createElement('div');
        token1.className = 'player-token player-1-token';
        token1.style.position = 'absolute';
        pos1Cell.appendChild(token1);
    }
    
    // Add Player 2 token
    const pos2Cell = document.getElementById(`cell-${player2Position + 1}`);
    if (pos2Cell) {
        const token2 = document.createElement('div');
        token2.className = 'player-token player-2-token';
        token2.style.position = 'absolute';
        token2.style.right = '5px';
        pos2Cell.appendChild(token2);
    }
    
    // Update position display (add 1 since backend uses 0-99, board uses 1-100)
    document.getElementById('pos1').textContent = `Pos: ${player1Position + 1}`;
    document.getElementById('pos2').textContent = `Pos: ${player2Position + 1}`;
}

// Roll dice and call API
async function rollDice() {
    if (isRolling) return;
    
    isRolling = true;
    const rollBtn = document.getElementById('rollBtn');
    const dice = document.getElementById('dice');
    const status = document.getElementById('status');
    
    rollBtn.disabled = true;
    dice.classList.add('rolling');
    status.textContent = `Player ${currentPlayer} rolling...`;
    status.className = 'status';
    
    try {
        const response = await fetch(API_URL, {
            method: 'GET'
        });
        
        const data = await response.json();
        
        // Simulate dice roll animation
        setTimeout(() => {
            dice.classList.remove('rolling');
            updateDiceDisplay(data.dice);
        }, 500);
        
        // Update position after delay
        setTimeout(() => {
            handleMove(data);
        }, 800);
        
    } catch (error) {
        console.error('Error:', error);
        status.textContent = 'Error connecting to server!';
        status.className = 'status';
        isRolling = false;
        rollBtn.disabled = false;
    }
}

// Update dice visual
function updateDiceDisplay(value) {
    const dice = document.getElementById('dice');
    // Simple dot representation - can be enhanced
    dice.innerHTML = `<span style="font-size: 32px; font-weight: bold; color: #333;">${value}</span>`;
}

// Handle the move result
function handleMove(data) {
    const status = document.getElementById('status');
    const rollBtn = document.getElementById('rollBtn');
    
    // Update current player position
    if (currentPlayer === 1) {
        player1Position = data.position;
    } else {
        player2Position = data.position;
    }
    
    // Check for snakes or ladders (backend already handles this, just display)
    let event = data.event;
    let displayPos = data.position + 1;
    
    if (event === 'snake') {
        status.textContent = `🐍 Oh no! Slid down to ${displayPos}`;
        status.className = 'status snake';
    } else if (event === 'ladder') {
        status.textContent = `🪜 Yay! Climbed up to ${displayPos}`;
        status.className = 'status ladder';
    } else if (event === 'win') {
        status.textContent = `🎉 Player ${currentPlayer} WINS!`;
        status.className = 'status win';
        rollBtn.textContent = 'Play Again';
        rollBtn.onclick = () => location.reload();
    } else if (event === 'retry') {
        status.textContent = `Need ${100 - (currentPlayer === 1 ? player1Position : player2Position)} to win!`;
        status.className = 'status';
    } else {
        status.textContent = `Player ${currentPlayer} moved to ${displayPos}`;
        status.className = 'status';
    }
    
    updatePlayerPositions();
    
    // Switch player
    currentPlayer = currentPlayer === 1 ? 2 : 1;
    
    isRolling = false;
    rollBtn.disabled = false;
}

// Reset game
async function resetGame() {
    try {
        await fetch("https://snake-and-ladder-backend-y9mr.onrender.com/SnakeAndLadder/Start", {
            method: 'GET'
        });
        player1Position = 0;
        player2Position = 0;
        currentPlayer = 1;
        updatePlayerPositions();
        document.getElementById('status').textContent = 'Game reset! Click "Roll Dice" to start.';
        document.getElementById('status').className = 'status';
        const rollBtn = document.getElementById('rollBtn');
        rollBtn.textContent = 'Roll Dice';
        rollBtn.onclick = () => rollDice();
    } catch (error) {
        console.error('Error resetting:', error);
    }
}

// Initialize game on load
initBoard();