class GameOfLife {
    constructor(containerId, options = {}) {
        this.container = document.getElementById(containerId);
        this.gridSize = options.gridSize || 20;
        this.speed = options.speed || 100;
        this.grid = [];
        this.generation = 0;
        this.timer = null;
        this.isRunning = false;

        this.init();
    }

    init() {
        this.createGrid();
        this.setupEventListeners();
    }

    createGrid() {
        this.container.innerHTML = '';
        this.container.style.gridTemplateColumns = `repeat(${this.gridSize}, 20px)`;
        this.grid = Array.from({ length: this.gridSize }, () => Array(this.gridSize).fill(0));
        
        for (let r = 0; r < this.gridSize; r++) {
            for (let c = 0; c < this.gridSize; c++) {
                const cell = document.createElement('div');
                cell.classList.add('cell');
                cell.dataset.row = r;
                cell.dataset.col = c;
                cell.addEventListener('click', () => this.toggleCell(r, c));
                this.container.appendChild(cell);
            }
        }
    }

    toggleCell(r, c) {
        this.grid[r][c] = this.grid[r][c] === 1 ? 0 : 1;
        this.updateView();
    }

    updateView() {
        const cells = this.container.children;
        for (let r = 0; r < this.gridSize; r++) {
            for (let c = 0; c < this.gridSize; c++) {
                const index = r * this.gridSize + c;
                const cell = cells[index];
                if (this.grid[r][c] === 1) {
                    cell.classList.add('alive');
                } else {
                    cell.classList.remove('alive');
                }
            }
        }
        document.getElementById('generation').textContent = this.generation;
    }

    nextGeneration() {
        const nextGrid = this.grid.map(arr => [...arr]);
        
        for (let r = 0; r < this.gridSize; r++) {
            for (let c = 0; c < this.gridSize; c++) {
                const neighbors = this.countNeighbors(r, c);
                
                if (this.grid[r][c] === 1) {
                    if (neighbors < 2 || neighbors > 3) {
                        nextGrid[r][c] = 0;
                    }
                } else {
                    if (neighbors === 3) {
                        nextGrid[r][c] = 1;
                    }
                }
            }
        }
        
        this.grid = nextGrid;
        this.generation++;
        this.updateView();
    }

    countNeighbors(r, c) {
        let count = 0;
        for (let dr = -1; dr <= 1; dr++) {
            for (let dc = -1; dc <= 1; dc++) {
                if (dr === 0 && dc === 0) continue;
                
                const nr = r + dr;
                const nc = c + dc;
                
                if (nr >= 0 && nr < this.gridSize && nc >= 0 && nc < this.gridSize) {
                    count += this.grid[nr][nc];
                }
            }
        }
        return count;
    }

    start() {
        if (this.isRunning) return;
        this.isRunning = true;
        this.timer = setInterval(() => this.nextGeneration(), this.speed);
    }

    stop() {
        this.isRunning = false;
        clearInterval(this.timer);
    }

    clear() {
        this.stop();
        this.grid = Array.from({ length: this.gridSize }, () => Array(this.gridSize).fill(0));
        this.generation = 0;
        this.updateView();
    }

    randomize() {
        this.grid = this.grid.map(row => row.map(() => Math.random() > 0.7 ? 1 : 0));
        this.generation = 0;
        this.updateView();
    }

    setupEventListeners() {
        // These are handled by the external controller for flexibility, 
        // but we can put default ones here or just manage them outside.
    }
}

// Initialize Game
const gridSizeInput = document.getElementById('gridSize');
const speedInput = document.getElementById('speed');
const startBtn = document.getElementById('startBtn');
const stopBtn = document.getElementById('stopBtn');
const clearBtn = document.getElementById('clearBtn');
const randomBtn = document.getElementById('randomBtn');

let game = new GameOfLife('gridContainer', {
    gridSize: parseInt(gridSizeInput.value),
    speed: parseInt(speedInput.value)
});

function updateGameSettings() {
    const size = parseInt(gridSizeInput.value);
    const speed = parseInt(speedInput.value);
    
    if (size !== game.gridSize) {
        game = new GameOfLife('gridContainer', {
            gridSize: size,
            speed: speed
        });
    } else {
        game.speed = speed;
        // If running, restart the timer with new speed
        if (game.isRunning) {
            game.stop();
            game.start();
        }
    }
}

startBtn.addEventListener('click', () => {
    game.start();
    startBtn.disabled = true;
    stopBtn.disabled = false;
});

stopBtn.addEventListener('click', () => {
    game.stop();
    startBtn.disabled = false;
    stopBtn.disabled = true;
});

clearBtn.addEventListener('click', () => {
    game.clear();
    startBtn.disabled = false;
    stopBtn.disabled = true;
});

randomBtn.addEventListener('click', () => {
    game.randomize();
});

gridSizeInput.addEventListener('change', updateGameSettings);
speedInput.addEventListener('change', updateGameSettings);
