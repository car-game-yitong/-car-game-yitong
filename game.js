let gameState = {
    difficulty: 'easy',
    level: 1,
    score: 0,
    lives: 3,
    currentGameType: '',
    roadGrid: [],
    targetColor: '',
    targetShape: '',
    mathQuestion: {},
    levelCount: 0,
    combo: 0,
    maxCombo: 0,
    timeLimit: 0,
    timeRemaining: 0,
    timerInterval: null,
    obstacles: []
};

const colors = [
    { name: '红色', hex: '#e74c3c' },
    { name: '蓝色', hex: '#3498db' },
    { name: '绿色', hex: '#2ecc71' },
    { name: '黄色', hex: '#f1c40f' },
    { name: '紫色', hex: '#9b59b6' },
    { name: '橙色', hex: '#e67e22' },
    { name: '粉色', hex: '#fd79a8' },
    { name: '青色', hex: '#00cec9' }
];

const shapes = [
    { name: '圆形', class: 'shape-circle' },
    { name: '方形', class: 'shape-square' },
    { name: '三角形', class: 'shape-triangle' },
    { name: '星形', class: 'shape-star' },
    { name: '菱形', class: 'shape-diamond' },
    { name: '六边形', class: 'shape-hexagon' },
    { name: '心形', class: 'shape-heart' },
    { name: '椭圆形', class: 'shape-oval' },
    { name: '梯形', class: 'shape-trapezoid' },
    { name: '五角星形', class: 'shape-pentagon' }
];

const difficultyConfig = {
    easy: {
        gridSize: 3,
        timeLimit: 60,
        obstacles: 0,
        colorCount: 4,
        shapeCount: 4,
        mathRange: 5,
        mathOps: ['+'],
        points: 10,
        comboBonus: 2
    },
    medium: {
        gridSize: 4,
        timeLimit: 45,
        obstacles: 1,
        colorCount: 6,
        shapeCount: 6,
        mathRange: 10,
        mathOps: ['+', '-'],
        points: 20,
        comboBonus: 5
    },
    hard: {
        gridSize: 5,
        timeLimit: 35,
        obstacles: 2,
        colorCount: 8,
        shapeCount: 8,
        mathRange: 12,
        mathOps: ['+', '-', '×'],
        points: 30,
        comboBonus: 10
    },
    expert: {
        gridSize: 6,
        timeLimit: 30,
        obstacles: 3,
        colorCount: 8,
        shapeCount: 10,
        mathRange: 20,
        mathOps: ['+', '-', '×', '÷'],
        points: 50,
        comboBonus: 15
    },
    master: {
        gridSize: 7,
        timeLimit: 25,
        obstacles: 4,
        colorCount: 8,
        shapeCount: 10,
        mathRange: 50,
        mathOps: ['+', '-', '×', '÷'],
        points: 80,
        comboBonus: 20
    }
};

function initGame() {
    gameState.level = 1;
    gameState.score = 0;
    gameState.lives = 3;
    gameState.levelCount = 0;
    gameState.combo = 0;
    gameState.maxCombo = 0;
    gameState.obstacles = [];
    stopTimer();
    updateUI();
}

function updateUI() {
    document.getElementById('level-num').textContent = gameState.level;
    document.getElementById('score').textContent = gameState.score;
    updateLives();
    updateCombo();
}

function updateLives() {
    let livesHTML = '';
    for (let i = 0; i < gameState.lives; i++) {
        livesHTML += '❤️';
    }
    for (let i = gameState.lives; i < 3; i++) {
        livesHTML += '🖤';
    }
    document.getElementById('lives').innerHTML = livesHTML;
}

function updateCombo() {
    const comboEl = document.getElementById('combo');
    if (comboEl) {
        comboEl.textContent = gameState.combo > 1 ? `🔥 ${gameState.combo}连击！` : '';
    }
}

function selectDifficulty(diff) {
    gameState.difficulty = diff;
    document.getElementById('start-screen').classList.remove('active');
    document.getElementById('game-screen').classList.add('active');
    initGame();
    loadLevel();
}

function goToStart() {
    stopTimer();
    document.getElementById('game-screen').classList.remove('active');
    document.getElementById('end-screen').classList.remove('active');
    document.getElementById('start-screen').classList.add('active');
}

function loadLevel() {
    hideAllGames();
    stopTimer();
    
    const gameTypes = ['road', 'color', 'shape', 'math'];
    const randomIndex = Math.floor(Math.random() * gameTypes.length);
    gameState.currentGameType = gameTypes[randomIndex];
    
    const config = difficultyConfig[gameState.difficulty];
    gameState.timeLimit = config.timeLimit;
    gameState.timeRemaining = config.timeLimit;
    
    startTimer();
    
    switch(gameState.currentGameType) {
        case 'road':
            loadRoadGame();
            break;
        case 'color':
            loadColorGame();
            break;
        case 'shape':
            loadShapeGame();
            break;
        case 'math':
            loadMathGame();
            break;
    }
}

function startTimer() {
    const timerEl = document.getElementById('timer');
    if (timerEl) {
        timerEl.textContent = gameState.timeRemaining;
    }
    
    gameState.timerInterval = setInterval(() => {
        gameState.timeRemaining--;
        if (timerEl) {
            timerEl.textContent = gameState.timeRemaining;
            timerEl.style.color = gameState.timeRemaining <= 10 ? '#e74c3c' : '#2c3e50';
        }
        
        if (gameState.timeRemaining <= 0) {
            stopTimer();
            showError('时间到！');
            gameState.lives--;
            gameState.combo = 0;
            updateLives();
            updateCombo();
            checkGameOver();
            if (gameState.lives > 0) {
                setTimeout(() => loadLevel(), 1500);
            }
        }
    }, 1000);
}

function stopTimer() {
    if (gameState.timerInterval) {
        clearInterval(gameState.timerInterval);
        gameState.timerInterval = null;
    }
}

function hideAllGames() {
    document.querySelectorAll('.game-type').forEach(el => el.classList.add('hidden'));
}

function showGame(gameId) {
    document.getElementById(gameId).classList.remove('hidden');
}

function loadRoadGame() {
    showGame('road-game');
    const config = difficultyConfig[gameState.difficulty];
    const gridSize = config.gridSize;
    generateRoadGrid(gridSize, config.obstacles);
}

function generateRoadGrid(size, obstacleCount) {
    const grid = document.getElementById('road-grid');
    grid.innerHTML = '';
    grid.style.gridTemplateColumns = `repeat(${size}, 1fr)`;
    
    gameState.roadGrid = [];
    gameState.obstacles = [];
    
    for (let row = 0; row < size; row++) {
        gameState.roadGrid[row] = [];
        for (let col = 0; col < size; col++) {
            const cell = document.createElement('div');
            cell.className = 'grid-cell';
            cell.dataset.row = row;
            cell.dataset.col = col;
            
            if (row === 0 && col === 0) {
                cell.classList.add('start');
                cell.textContent = '🚗';
                gameState.roadGrid[row][col] = 'start';
            } else if (row === size - 1 && col === size - 1) {
                cell.classList.add('end');
                cell.textContent = '🏠';
                gameState.roadGrid[row][col] = 'end';
            } else {
                gameState.roadGrid[row][col] = '';
                cell.addEventListener('click', function() {
                    toggleRoadCell(row, col);
                });
            }
            
            grid.appendChild(cell);
        }
    }
    
    placeObstacles(size, obstacleCount);
}

function placeObstacles(size, count) {
    for (let i = 0; i < count; i++) {
        let row, col;
        do {
            row = Math.floor(Math.random() * size);
            col = Math.floor(Math.random() * size);
        } while ((row === 0 && col === 0) || 
                 (row === size - 1 && col === size - 1) ||
                 gameState.roadGrid[row][col] === 'obstacle');
        
        gameState.roadGrid[row][col] = 'obstacle';
        const cell = document.querySelector(`[data-row="${row}"][data-col="${col}"]`);
        cell.classList.add('obstacle');
        cell.textContent = '🚧';
        gameState.obstacles.push({row, col});
    }
}

function toggleRoadCell(row, col) {
    const cell = document.querySelector(`[data-row="${row}"][data-col="${col}"]`);
    if (gameState.roadGrid[row][col] === 'obstacle') return;
    
    if (gameState.roadGrid[row][col] === '') {
        gameState.roadGrid[row][col] = 'road';
        cell.classList.add('road');
        cell.textContent = '🛤️';
    } else {
        gameState.roadGrid[row][col] = '';
        cell.classList.remove('road');
        cell.textContent = '';
    }
}

function checkRoad() {
    const size = gameState.roadGrid.length;
    const visited = Array(size).fill(null).map(() => Array(size).fill(false));
    const path = findPath(0, 0, size - 1, size - 1, visited);
    
    if (path) {
        gameState.combo++;
        if (gameState.combo > gameState.maxCombo) {
            gameState.maxCombo = gameState.combo;
        }
        const config = difficultyConfig[gameState.difficulty];
        const comboBonus = (gameState.combo - 1) * config.comboBonus;
        const totalPoints = config.points + comboBonus;
        
        gameState.score += totalPoints;
        const message = gameState.combo > 1 ? 
            `🎉 太棒了！${gameState.combo}连击！+${totalPoints}分！` : 
            '🎉 太棒了！小汽车回家了！';
        showSuccess(message);
        updateCombo();
        setTimeout(() => nextLevel(), 1500);
    } else {
        showError('再试试！这条路不通哦~');
        gameState.lives--;
        gameState.combo = 0;
        updateLives();
        updateCombo();
        checkGameOver();
    }
}

function findPath(startRow, startCol, endRow, endCol, visited) {
    if (startRow === endRow && startCol === endCol) return true;
    if (startRow < 0 || startRow >= gameState.roadGrid.length ||
        startCol < 0 || startCol >= gameState.roadGrid.length) return false;
    if (visited[startRow][startCol]) return false;
    if (gameState.roadGrid[startRow][startCol] === 'obstacle') return false;
    if (gameState.roadGrid[startRow][startCol] !== 'road' &&
        !(startRow === 0 && startCol === 0)) return false;
    
    visited[startRow][startCol] = true;
    
    return findPath(startRow + 1, startCol, endRow, endCol, visited) ||
           findPath(startRow - 1, startCol, endRow, endCol, visited) ||
           findPath(startRow, startCol + 1, endRow, endCol, visited) ||
           findPath(startRow, startCol - 1, endRow, endCol, visited);
}

function loadColorGame() {
    showGame('color-game');
    const config = difficultyConfig[gameState.difficulty];
    
    const shuffledColors = [...colors].sort(() => Math.random() - 0.5);
    const colorsToUse = shuffledColors.slice(0, config.colorCount);
    
    const targetIndex = Math.floor(Math.random() * colorsToUse.length);
    gameState.targetColor = colorsToUse[targetIndex];
    
    document.getElementById('target-color').style.backgroundColor = gameState.targetColor.hex;
    
    const colorOptions = document.getElementById('color-options');
    colorOptions.innerHTML = '';
    
    const displayColors = [...colorsToUse].sort(() => Math.random() - 0.5);
    displayColors.forEach(color => {
        const option = document.createElement('div');
        option.className = 'color-option';
        option.style.backgroundColor = color.hex;
        option.dataset.color = color.name;
        option.addEventListener('click', function() {
            checkColor(color.name);
        });
        colorOptions.appendChild(option);
    });
}

function checkColor(selectedColor) {
    if (selectedColor === gameState.targetColor.name) {
        gameState.combo++;
        if (gameState.combo > gameState.maxCombo) {
            gameState.maxCombo = gameState.combo;
        }
        const config = difficultyConfig[gameState.difficulty];
        const comboBonus = (gameState.combo - 1) * config.comboBonus;
        const totalPoints = config.points + comboBonus;
        
        gameState.score += totalPoints;
        const message = gameState.combo > 1 ? 
            `🎉 正确！${gameState.combo}连击！+${totalPoints}分！` : 
            '🎉 正确！太棒了！';
        showSuccess(message);
        updateCombo();
        setTimeout(() => nextLevel(), 1500);
    } else {
        showError('颜色不对，再试试！');
        gameState.lives--;
        gameState.combo = 0;
        updateLives();
        updateCombo();
        checkGameOver();
    }
}

function loadShapeGame() {
    showGame('shape-game');
    const config = difficultyConfig[gameState.difficulty];
    
    const shapesToUse = shapes.slice(0, config.shapeCount);
    
    const targetIndex = Math.floor(Math.random() * shapesToUse.length);
    gameState.targetShape = shapesToUse[targetIndex];
    
    const targetShapeEl = document.getElementById('target-shape');
    targetShapeEl.innerHTML = '';
    
    if (gameState.targetShape.class === 'shape-star') {
        targetShapeEl.textContent = '⭐';
    } else if (gameState.targetShape.class === 'shape-pentagon') {
        targetShapeEl.textContent = '⬟';
    } else {
        const shape = document.createElement('div');
        shape.className = gameState.targetShape.class;
        targetShapeEl.appendChild(shape);
    }
    
    const shuffledShapes = [...shapesToUse].sort(() => Math.random() - 0.5);
    const shapeOptions = document.getElementById('shape-options');
    shapeOptions.innerHTML = '';
    
    shuffledShapes.forEach(shape => {
        const option = document.createElement('div');
        option.className = 'shape-option';
        option.dataset.shape = shape.name;
        
        if (shape.class === 'shape-star') {
            option.textContent = '⭐';
        } else if (shape.class === 'shape-pentagon') {
            option.textContent = '⬟';
        } else {
            const shapeEl = document.createElement('div');
            shapeEl.className = shape.class;
            option.appendChild(shapeEl);
        }
        
        option.addEventListener('click', function() {
            checkShape(shape.name);
        });
        shapeOptions.appendChild(option);
    });
}

function checkShape(selectedShape) {
    if (selectedShape === gameState.targetShape.name) {
        gameState.combo++;
        if (gameState.combo > gameState.maxCombo) {
            gameState.maxCombo = gameState.combo;
        }
        const config = difficultyConfig[gameState.difficulty];
        const comboBonus = (gameState.combo - 1) * config.comboBonus;
        const totalPoints = config.points + comboBonus;
        
        gameState.score += totalPoints;
        const message = gameState.combo > 1 ? 
            `🎉 正确！${gameState.combo}连击！+${totalPoints}分！` : 
            '🎉 正确！太棒了！';
        showSuccess(message);
        updateCombo();
        setTimeout(() => nextLevel(), 1500);
    } else {
        showError('形状不对，再试试！');
        gameState.lives--;
        gameState.combo = 0;
        updateLives();
        updateCombo();
        checkGameOver();
    }
}

function loadMathGame() {
    showGame('math-game');
    const config = difficultyConfig[gameState.difficulty];
    
    let num1, num2, num3, answer, operation;
    const ops = config.mathOps;
    
    switch(gameState.difficulty) {
        case 'easy':
            num1 = Math.floor(Math.random() * config.mathRange) + 1;
            num2 = Math.floor(Math.random() * config.mathRange) + 1;
            operation = '+';
            answer = num1 + num2;
            break;
        case 'medium':
            num1 = Math.floor(Math.random() * config.mathRange) + 1;
            num2 = Math.floor(Math.random() * config.mathRange) + 1;
            operation = ops[Math.floor(Math.random() * ops.length)];
            answer = operation === '+' ? num1 + num2 : num1 - num2;
            if (answer < 0) {
                [num1, num2] = [num2, num1];
                answer = num1 - num2;
            }
            break;
        case 'hard':
            num1 = Math.floor(Math.random() * config.mathRange) + 1;
            num2 = Math.floor(Math.random() * config.mathRange) + 1;
            operation = ops[Math.floor(Math.random() * ops.length)];
            if (operation === '+') answer = num1 + num2;
            else if (operation === '-') {
                answer = num1 - num2;
                if (answer < 0) {
                    [num1, num2] = [num2, num1];
                    answer = num1 - num2;
                }
            } else answer = num1 * num2;
            break;
        case 'expert':
        case 'master':
            num1 = Math.floor(Math.random() * config.mathRange) + 1;
            num2 = Math.floor(Math.random() * config.mathRange) + 1;
            operation = ops[Math.floor(Math.random() * ops.length)];
            if (operation === '+') answer = num1 + num2;
            else if (operation === '-') answer = num1 - num2;
            else if (operation === '×') answer = num1 * num2;
            else {
                num2 = Math.floor(Math.random() * 20) + 1;
                answer = Math.floor(num1 / num2);
                num1 = answer * num2;
            }
            
            if (gameState.difficulty === 'master' && Math.random() > 0.5 && answer > 0) {
                if (Math.random() > 0.5) {
                    num3 = Math.floor(Math.random() * 30) + 1;
                    answer = answer + num3;
                    document.getElementById('math-question').textContent = num1 + ' ' + operation + ' ' + num2 + ' + ' + num3 + ' = ?';
                } else {
                    num3 = Math.floor(Math.random() * Math.min(answer, 20)) + 1;
                    answer = answer - num3;
                    document.getElementById('math-question').textContent = num1 + ' ' + operation + ' ' + num2 + ' - ' + num3 + ' = ?';
                }
            } else {
                document.getElementById('math-question').textContent = num1 + ' ' + operation + ' ' + num2 + ' = ?';
            }
            break;
    }
    
    if (gameState.difficulty !== 'master' || !num3) {
        gameState.mathQuestion = { num1, num2, operation, answer };
        document.getElementById('math-question').textContent = num1 + ' ' + operation + ' ' + num2 + ' = ?';
    } else {
        gameState.mathQuestion = { num1, num2, num3, operation, answer };
    }
    
    const options = generateOptions(answer);
    const mathOptions = document.getElementById('math-options');
    mathOptions.innerHTML = '';
    
    options.forEach(opt => {
        const button = document.createElement('button');
        button.className = 'answer-option';
        button.textContent = opt;
        button.addEventListener('click', function() {
            checkMathAnswer(opt);
        });
        mathOptions.appendChild(button);
    });
}

function generateOptions(correctAnswer) {
    const options = new Set([correctAnswer]);
    const maxVal = gameState.difficulty === 'master' ? 300 : 
                   gameState.difficulty === 'expert' ? 150 : 80;
    while (options.size < 4) {
        let wrong = Math.floor(Math.random() * maxVal) + 1;
        if (wrong !== correctAnswer) options.add(wrong);
    }
    return [...options].sort(() => Math.random() - 0.5);
}

function checkMathAnswer(selected) {
    if (parseInt(selected) === gameState.mathQuestion.answer) {
        gameState.combo++;
        if (gameState.combo > gameState.maxCombo) {
            gameState.maxCombo = gameState.combo;
        }
        const config = difficultyConfig[gameState.difficulty];
        const comboBonus = (gameState.combo - 1) * config.comboBonus;
        const totalPoints = config.points + comboBonus;
        
        gameState.score += totalPoints;
        const message = gameState.combo > 1 ? 
            `🎉 太棒了！${gameState.combo}连击！+${totalPoints}分！` : 
            '🎉 太棒了！数学天才！';
        showSuccess(message);
        updateCombo();
        setTimeout(() => nextLevel(), 1500);
    } else {
        showError('不对哦，答案是' + gameState.mathQuestion.answer + '！');
        gameState.lives--;
        gameState.combo = 0;
        updateLives();
        updateCombo();
        checkGameOver();
    }
}

function nextLevel() {
    gameState.levelCount++;
    if (gameState.levelCount >= 3) {
        gameState.level++;
        gameState.levelCount = 0;
        
        if (gameState.level % 5 === 0 && gameState.lives < 3) {
            gameState.lives++;
            updateLives();
            showSuccess('🎁 奖励一条生命！');
        }
    }
    updateUI();
    loadLevel();
}

function checkGameOver() {
    if (gameState.lives <= 0) {
        stopTimer();
        setTimeout(() => endGame(), 1000);
    }
}

function endGame() {
    document.getElementById('game-screen').classList.remove('active');
    document.getElementById('end-screen').classList.add('active');
    document.getElementById('final-score').textContent = gameState.score;
    
    let message = '';
    if (gameState.score >= 300) message = '� 太厉害了！你是超级小车神！';
    else if (gameState.score >= 200) message = '🌟 非常出色！继续保持！';
    else if (gameState.score >= 100) message = '🎉 做得很棒！继续加油！';
    else if (gameState.score >= 50) message = '👍 不错哦！多练习会更好！';
    else message = '💪 别放弃，再来一次！';
    
    const maxComboEl = document.getElementById('max-combo');
    if (maxComboEl) {
        maxComboEl.textContent = `最高连击: ${gameState.maxCombo}`;
    }
    
    document.getElementById('performance-message').textContent = message;
}

function restartGame() {
    document.getElementById('end-screen').classList.remove('active');
    document.getElementById('game-screen').classList.add('active');
    initGame();
    loadLevel();
}

function showSuccess(message) {
    const modal = document.getElementById('feedback-modal');
    document.getElementById('modal-icon').textContent = '🎉';
    document.getElementById('modal-message').textContent = message;
    modal.classList.add('show');
    setTimeout(() => closeModal(), 1500);
}

function showError(message) {
    const modal = document.getElementById('feedback-modal');
    document.getElementById('modal-icon').textContent = '😢';
    document.getElementById('modal-message').textContent = message;
    modal.classList.add('show');
    setTimeout(() => closeModal(), 1500);
}

function closeModal() {
    document.getElementById('feedback-modal').classList.remove('show');
}

document.addEventListener('DOMContentLoaded', function() {
    document.querySelectorAll('.diff-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            selectDifficulty(this.dataset.diff);
        });
    });
    
    document.querySelector('.back-btn').addEventListener('click', goToStart);
    document.getElementById('check-road-btn').addEventListener('click', checkRoad);
    document.getElementById('modal-btn').addEventListener('click', closeModal);
    document.getElementById('restart-btn').addEventListener('click', restartGame);
});