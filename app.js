// Game Configuration
const CONFIG = {
    boardSize: 3,
    matchFormats: {
        bestOf3: { name: "Best of 3", winThreshold: 2 },
        bestOf5: { name: "Best of 5", winThreshold: 3 }
    },
    timerLevels: {
        firstDraw: 5000,
        secondDraw: 3000,
        thirdPlusDraw: 1000
    },
    playerModes: {
        pvp: "Player vs Player",
        pvb: "Player vs Bot"
    }
};

// Game State
let gameState = {
    currentScreen: 'main-menu',
    selectedMode: null,
    selectedFormat: null,
    currentPlayer: 'X',
    board: Array(9).fill(''),
    scores: { X: 0, O: 0 },
    currentRound: 1,
    winThreshold: 2,
    consecutiveDraws: 0,
    timerActive: false,
    currentTimer: null,
    timeLeft: 0,
    soundEnabled: true,
    gameEnded: false,
    isBot: false
};

// DOM Elements
const screenNames = {
    mainMenu: 'main-menu',
    gameScreen: 'game-screen',
    victoryScreen: 'victory-screen'
}

const screens = {
    mainMenu: document.getElementById(screenNames.mainMenu),
    gameScreen: document.getElementById(screenNames.gameScreen),
    victoryScreen: document.getElementById(screenNames.victoryScreen)
};


const elements = {
    modeButtons: document.querySelectorAll('.mode-btn'),
    formatButtons: document.querySelectorAll('.format-btn'),
    startGameBtn: document.getElementById('start-game'),
    formatSelection: document.querySelector('.format-selection'),
    gameBoard: document.getElementById('game-board'),
    cells: document.querySelectorAll('.cell'),
    turnText: document.getElementById('turn-text'),
    timerContainer: document.getElementById('timer-container'),
    timerValue: document.getElementById('timer-value'),
    timerFill: document.getElementById('timer-fill'),
    roundDisplay: document.getElementById('round-display'),
    matchFormat: document.getElementById('match-format'),
    player1Score: document.getElementById('player1-score'),
    player2Score: document.getElementById('player2-score'),
    player1Label: document.getElementById('player1-label'),
    player2Label: document.getElementById('player2-label'),
    strikeLine: document.getElementById('strike-line').querySelector('line'),
    newRoundBtn: document.getElementById('new-round'),
    backToMenuBtn: document.getElementById('back-to-menu'),
    toggleSoundBtn: document.getElementById('toggle-sound'),
    victoryTitle: document.getElementById('victory-title'),
    finalPlayer1Score: document.getElementById('final-player1-score'),
    finalPlayer2Score: document.getElementById('final-player2-score'),
    finalPlayer1Label: document.getElementById('final-player1-label'),
    finalPlayer2Label: document.getElementById('final-player2-label'),
    playAgainBtn: document.getElementById('play-again'),
    backToMenuVictoryBtn: document.getElementById('back-to-menu-victory'),
    confettiContainer: document.getElementById('confetti-container'),
    drawNotification: document.getElementById('draw-notification'),
    drawText: document.getElementById('draw-text')
};

// Winning combinations
const WINNING_COMBINATIONS = [
    [0, 1, 2], [3, 4, 5], [6, 7, 8], // Rows
    [0, 3, 6], [1, 4, 7], [2, 5, 8], // Columns
    [0, 4, 8], [2, 4, 6] // Diagonals
];

// Initialize Game
document.addEventListener('DOMContentLoaded', initializeGame);

function initializeGame() {
    setupEventListeners();
    showScreen(screenNames.mainMenu);
}

function setupEventListeners() {
    // Mode selection
    elements.modeButtons.forEach(btn => {
        btn.addEventListener('click', () => selectMode(btn.dataset.mode));
    });

    // Format selection
    elements.formatButtons.forEach(btn => {
        btn.addEventListener('click', () => selectFormat(btn.dataset.format));
    });

    // Start game
    elements.startGameBtn.addEventListener('click', startGame);

    // Game board
    elements.cells.forEach((cell, index) => {
        cell.addEventListener('click', () => makeMove(index));
    });

    // Game controls
    elements.newRoundBtn.addEventListener('click', startNewRound);
    elements.backToMenuBtn.addEventListener('click', () => showScreen(screenNames.mainMenu));
    elements.toggleSoundBtn.addEventListener('click', toggleSound);

    // Victory screen
    elements.playAgainBtn.addEventListener('click', playAgain);
    elements.backToMenuVictoryBtn.addEventListener('click', () => showScreen(screenNames.mainMenu));
}

function selectMode(mode) {
    gameState.selectedMode = mode;
    gameState.isBot = mode === 'pvb';
    
    // Update UI
    elements.modeButtons.forEach(btn => {
        btn.classList.toggle('selected', btn.dataset.mode === mode);
    });
    
    elements.formatSelection.classList.remove('hidden');
    
    // Update player labels based on mode
    if (mode === 'pvb') {
        elements.player1Label.textContent = 'Player (X)';
        elements.player2Label.textContent = 'Bot (O)';
    } else {
        elements.player1Label.textContent = 'Player 1 (X)';
        elements.player2Label.textContent = 'Player 2 (O)';
    }
}

function selectFormat(format) {
    gameState.selectedFormat = format;
    gameState.winThreshold = CONFIG.matchFormats[format].winThreshold;
    
    // Update UI
    elements.formatButtons.forEach(btn => {
        btn.classList.toggle('selected', btn.dataset.format === format);
    });
    
    elements.startGameBtn.classList.remove('hidden');
    elements.matchFormat.textContent = CONFIG.matchFormats[format].name;
}

function startGame() {
    resetGameState();
    setupGameScreen();
    showScreen(screenNames.gameScreen);
    updateUI();
}

function resetGameState() {
    gameState.currentPlayer = 'X';
    gameState.board = Array(9).fill('');
    gameState.scores = { X: 0, O: 0 };
    gameState.currentRound = 1;
    gameState.consecutiveDraws = 0;
    gameState.timerActive = false;
    gameState.gameEnded = false;
    clearTimer();
}

function setupGameScreen() {
    // Clear board
    elements.cells.forEach(cell => {
        cell.textContent = '';
        cell.className = 'cell';
    });
    
    // Reset strike line
    elements.strikeLine.style.opacity = '0';
    
    // Update labels
    elements.finalPlayer1Label.textContent = elements.player1Label.textContent;
    elements.finalPlayer2Label.textContent = elements.player2Label.textContent;
}

function showScreen(screenName) {
    // Hide all screens
    Object.values(screens).forEach(screen => {
        screen.classList.remove('active');
    });
    
    // Show target screen
    screenNameKey = Object.keys(screenNames).find(key => screenNames[key] === screenName)
    screens[screenNameKey].classList.add('active');
    gameState.currentScreen = screenName;
    
    // Reset menu state if going back to main menu
    if (screenName === screenNames.mainMenu) {
        resetMenuState();
    }
}

function resetMenuState() {
    gameState.selectedMode = null;
    gameState.selectedFormat = null;
    elements.modeButtons.forEach(btn => btn.classList.remove('selected'));
    elements.formatButtons.forEach(btn => btn.classList.remove('selected'));
    elements.formatSelection.classList.add('hidden');
    elements.startGameBtn.classList.add('hidden');
}

function makeMove(index) {
    if (gameState.board[index] !== '' || gameState.gameEnded) return;
    
    // Clear timer if active
    if (gameState.timerActive) {
        clearTimer();
    }
    
    // Place symbol
    gameState.board[index] = gameState.currentPlayer;
    const cell = elements.cells[index];
    
    // Add symbol with animation
    const symbol = document.createElement('span');
    symbol.className = 'symbol animate-in';
    symbol.textContent = gameState.currentPlayer;
    cell.appendChild(symbol);
    cell.classList.add(gameState.currentPlayer.toLowerCase());
    
    // Play sound effect
    playSound('move');
    
    // Check for win or draw
    const winner = checkWinner();
    if (winner) {
        handleRoundWin(winner);
    } else if (gameState.board.every(cell => cell !== '')) {
        handleRoundDraw();
    } else {
        // Switch players
        switchPlayer();
        
        // Bot turn if applicable
        if (gameState.isBot && gameState.currentPlayer === 'O') {
            setTimeout(() => makeBotMove(), 500);
        }
    }
    
    updateUI();
}

function makeBotMove() {
    if (gameState.gameEnded) return;
    
    const bestMove = getBestMove();
    if (bestMove !== -1) {
        makeMove(bestMove);
    }
}

function getBestMove() {
    // Simple but effective AI strategy
    
    // 1. Try to win
    for (let i = 0; i < 9; i++) {
        if (gameState.board[i] === '') {
            gameState.board[i] = 'O';
            if (checkWinner() === 'O') {
                gameState.board[i] = '';
                return i;
            }
            gameState.board[i] = '';
        }
    }
    
    // 2. Block player from winning
    for (let i = 0; i < 9; i++) {
        if (gameState.board[i] === '') {
            gameState.board[i] = 'X';
            if (checkWinner() === 'X') {
                gameState.board[i] = '';
                return i;
            }
            gameState.board[i] = '';
        }
    }
    
    // 3. Take center if available
    if (gameState.board[4] === '') return 4;
    
    // 4. Take corners
    const corners = [0, 2, 6, 8];
    const availableCorners = corners.filter(i => gameState.board[i] === '');
    if (availableCorners.length > 0) {
        return availableCorners[Math.floor(Math.random() * availableCorners.length)];
    }
    
    // 5. Take any available space
    const available = gameState.board.map((cell, index) => cell === '' ? index : null).filter(i => i !== null);
    return available.length > 0 ? available[Math.floor(Math.random() * available.length)] : -1;
}

function checkWinner() {
    for (const combination of WINNING_COMBINATIONS) {
        const [a, b, c] = combination;
        if (gameState.board[a] && 
            gameState.board[a] === gameState.board[b] && 
            gameState.board[a] === gameState.board[c]) {
            return gameState.board[a];
        }
    }
    return null;
}

function handleRoundWin(winner) {
    gameState.gameEnded = true;
    gameState.scores[winner]++;
    gameState.consecutiveDraws = 0; // Reset draw counter
    
    // Show winning line animation
    showWinningLine();
    
    // Play win sound
    playSound('win');
    
    // Check if match is won
    if (gameState.scores[winner] >= gameState.winThreshold) {
        setTimeout(() => handleMatchWin(winner), 1500);
    } else {
        setTimeout(() => {
            startNewRound();
        }, 2000);
    }
    
    updateUI();
}

function handleRoundDraw() {
    gameState.gameEnded = true;
    gameState.consecutiveDraws++;
    
    // Show draw notification
    showDrawNotification();
    
    setTimeout(() => {
        startNewRound();
    }, 2000);
}

function handleMatchWin(winner) {
    const winnerName = gameState.isBot ? 
        (winner === 'X' ? 'Player' : 'Bot') :
        (winner === 'X' ? 'Player 1' : 'Player 2');
    
    elements.victoryTitle.textContent = `🎉 ${winnerName} Wins! 🎉`;
    elements.finalPlayer1Score.textContent = gameState.scores.X;
    elements.finalPlayer2Score.textContent = gameState.scores.O;
    
    // Play celebration
    playConfetti();
    playSound('celebration');
    
    // Add shake effect
    document.body.classList.add('shake');
    setTimeout(() => document.body.classList.remove('shake'), 1000);
    
    setTimeout(() => showScreen(screenNames.victoryScreen), 1500);
}

function startNewRound() {
    gameState.currentRound++;
    gameState.currentPlayer = 'X';
    gameState.board = Array(9).fill('');
    gameState.gameEnded = false;
    
    // Clear board UI
    elements.cells.forEach(cell => {
        cell.textContent = '';
        cell.className = 'cell';
    });
    
    // Reset strike line
    elements.strikeLine.style.opacity = '0';
    
    // Setup timer if there were consecutive draws
    setupTimerForRound();
    
    updateUI();
}

function setupTimerForRound() {
    if (gameState.consecutiveDraws > 0) {
        gameState.timerActive = true;
        
        // Determine timer duration based on consecutive draws
        let timerDuration;
        if (gameState.consecutiveDraws === 1) {
            timerDuration = CONFIG.timerLevels.firstDraw;
        } else if (gameState.consecutiveDraws === 2) {
            timerDuration = CONFIG.timerLevels.secondDraw;
        } else {
            timerDuration = CONFIG.timerLevels.thirdPlusDraw;
        }
        
        startTimer(timerDuration);
    } else {
        gameState.timerActive = false;
        elements.timerContainer.classList.add('hidden');
    }
}

function startTimer(duration) {
    gameState.timeLeft = duration;
    elements.timerContainer.classList.remove('hidden');
    
    gameState.currentTimer = setInterval(() => {
        gameState.timeLeft -= 100;
        updateTimerDisplay();
        
        if (gameState.timeLeft <= 0) {
            clearTimer();
            handleTimerExpired();
        }
    }, 100);
}

function updateTimerDisplay() {
    const seconds = Math.ceil(gameState.timeLeft / 1000);
    elements.timerValue.textContent = seconds;
    
    // Update timer fill and colors
    const totalTime = gameState.consecutiveDraws === 1 ? CONFIG.timerLevels.firstDraw :
                     gameState.consecutiveDraws === 2 ? CONFIG.timerLevels.secondDraw :
                     CONFIG.timerLevels.thirdPlusDraw;
    
    const percentage = (gameState.timeLeft / totalTime) * 100;
    elements.timerFill.style.width = `${percentage}%`;
    
    // Update colors based on time remaining
    elements.timerFill.className = 'timer-fill';
    elements.timerContainer.className = 'timer-container';
    
    if (percentage > 50) {
        elements.timerFill.classList.add('success');
    } else if (percentage > 25) {
        elements.timerFill.classList.add('warning');
    } else {
        elements.timerFill.classList.add('danger');
        elements.timerContainer.classList.add('urgent');
    }
    
    // Play tick sound in last 3 seconds
    if (seconds <= 3 && gameState.timeLeft % 1000 < 100) {
        playSound('timer');
    }
}

function handleTimerExpired() {
    // Current player loses their turn
    // For simplicity, we'll make a random move for them
    const availableMoves = gameState.board.map((cell, index) => cell === '' ? index : null).filter(i => i !== null);
    
    if (availableMoves.length > 0) {
        const randomMove = availableMoves[Math.floor(Math.random() * availableMoves.length)];
        makeMove(randomMove);
    }
}

function clearTimer() {
    if (gameState.currentTimer) {
        clearInterval(gameState.currentTimer);
        gameState.currentTimer = null;
    }
    elements.timerContainer.classList.add('hidden');
}

function switchPlayer() {
    gameState.currentPlayer = gameState.currentPlayer === 'X' ? 'O' : 'X';
    
    // Start timer for new player if active
    if (gameState.timerActive) {
        const timerDuration = gameState.consecutiveDraws === 1 ? CONFIG.timerLevels.firstDraw :
                             gameState.consecutiveDraws === 2 ? CONFIG.timerLevels.secondDraw :
                             CONFIG.timerLevels.thirdPlusDraw;
        startTimer(timerDuration);
    }
}

function showWinningLine() {
    const winner = checkWinner();
    if (!winner) return;
    
    // Find winning combination
    let winningCombo = null;
    for (const combination of WINNING_COMBINATIONS) {
        const [a, b, c] = combination;
        if (gameState.board[a] === winner && 
            gameState.board[b] === winner && 
            gameState.board[c] === winner) {
            winningCombo = combination;
            break;
        }
    }
    
    if (!winningCombo) return;
    
    // Calculate line positions
    const boardRect = elements.gameBoard.getBoundingClientRect();
    const cellSize = boardRect.width / 3;
    
    let x1, y1, x2, y2;
    
    if (winningCombo[0] === 0 && winningCombo[2] === 2) { // Top row
        x1 = cellSize * 0.5; y1 = cellSize * 0.5;
        x2 = cellSize * 2.5; y2 = cellSize * 0.5;
    } else if (winningCombo[0] === 3 && winningCombo[2] === 5) { // Middle row
        x1 = cellSize * 0.5; y1 = cellSize * 1.5;
        x2 = cellSize * 2.5; y2 = cellSize * 1.5;
    } else if (winningCombo[0] === 6 && winningCombo[2] === 8) { // Bottom row
        x1 = cellSize * 0.5; y1 = cellSize * 2.5;
        x2 = cellSize * 2.5; y2 = cellSize * 2.5;
    } else if (winningCombo[0] === 0 && winningCombo[2] === 6) { // Left column
        x1 = cellSize * 0.5; y1 = cellSize * 0.5;
        x2 = cellSize * 0.5; y2 = cellSize * 2.5;
    } else if (winningCombo[0] === 1 && winningCombo[2] === 7) { // Middle column
        x1 = cellSize * 1.5; y1 = cellSize * 0.5;
        x2 = cellSize * 1.5; y2 = cellSize * 2.5;
    } else if (winningCombo[0] === 2 && winningCombo[2] === 8) { // Right column
        x1 = cellSize * 2.5; y1 = cellSize * 0.5;
        x2 = cellSize * 2.5; y2 = cellSize * 2.5;
    } else if (winningCombo[0] === 0 && winningCombo[2] === 8) { // Main diagonal
        x1 = cellSize * 0.5; y1 = cellSize * 0.5;
        x2 = cellSize * 2.5; y2 = cellSize * 2.5;
    } else if (winningCombo[0] === 2 && winningCombo[2] === 6) { // Anti-diagonal
        x1 = cellSize * 2.5; y1 = cellSize * 0.5;
        x2 = cellSize * 0.5; y2 = cellSize * 2.5;
    }
    
    // Animate the line
    elements.strikeLine.setAttribute('x1', x1);
    elements.strikeLine.setAttribute('y1', y1);
    elements.strikeLine.setAttribute('x2', x1);
    elements.strikeLine.setAttribute('y2', y1);
    elements.strikeLine.style.opacity = '1';
    
    setTimeout(() => {
        elements.strikeLine.setAttribute('x2', x2);
        elements.strikeLine.setAttribute('y2', y2);
    }, 100);
}

function showDrawNotification() {
    const messages = [
        "Round Draw! Next round will have a 5-second timer.",
        "Another Draw! Timer reduced to 3 seconds.",
        "Draw again! Timer now at 1 second per move!"
    ];
    
    const messageIndex = Math.min(gameState.consecutiveDraws - 1, 2);
    elements.drawText.textContent = messages[messageIndex];
    
    elements.drawNotification.classList.remove('hidden');
    elements.drawNotification.classList.add('show');
    
    setTimeout(() => {
        elements.drawNotification.classList.remove('show');
        setTimeout(() => {
            elements.drawNotification.classList.add('hidden');
        }, 300);
    }, 2000);
}

function playConfetti() {
    elements.confettiContainer.innerHTML = '';
    
    for (let i = 0; i < 50; i++) {
        const confetti = document.createElement('div');
        confetti.className = 'confetti-piece';
        confetti.style.left = Math.random() * 100 + '%';
        confetti.style.animationDelay = Math.random() * 2 + 's';
        confetti.style.animationDuration = (Math.random() * 3 + 2) + 's';
        elements.confettiContainer.appendChild(confetti);
    }
    
    setTimeout(() => {
        elements.confettiContainer.innerHTML = '';
    }, 4000);
}

function updateUI() {
    // Update turn indicator
    if (gameState.gameEnded) {
        elements.turnText.textContent = "Round Complete";
    } else {
        const playerName = gameState.isBot && gameState.currentPlayer === 'O' ? "Bot's" : 
                          gameState.isBot ? "Your" :
                          gameState.currentPlayer === 'X' ? "Player 1's" : "Player 2's";
        elements.turnText.textContent = `${playerName} Turn`;
    }
    
    // Update scores
    elements.player1Score.textContent = gameState.scores.X;
    elements.player2Score.textContent = gameState.scores.O;
    
    // Update round display
    elements.roundDisplay.textContent = `Round ${gameState.currentRound}`;
    
    // Update cell states
    elements.cells.forEach((cell, index) => {
        if (gameState.gameEnded || (gameState.isBot && gameState.currentPlayer === 'O')) {
            cell.classList.add('disabled');
        } else {
            cell.classList.remove('disabled');
        }
    });
}

function toggleSound() {
    gameState.soundEnabled = !gameState.soundEnabled;
    elements.toggleSoundBtn.textContent = gameState.soundEnabled ? '🔊' : '🔇';
}

function playSound(type) {
    if (!gameState.soundEnabled) return;
    
    // Simulate sound effects with visual feedback
    const button = elements.toggleSoundBtn;
    button.style.transform = 'scale(1.1)';
    setTimeout(() => {
        button.style.transform = 'scale(1)';
    }, 100);
}

function playAgain() {
    resetGameState();
    setupGameScreen();
    showScreen(screenNames.gameScreen);
    updateUI();
}