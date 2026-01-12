const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const startScreen = document.getElementById('startScreen');
const gameOverScreen = document.getElementById('gameOverScreen');
const scoreElement = document.getElementById('score');
const finalScoreElement = document.getElementById('finalScore');

let gameState = 'start';
let score = 0;
let frames = 0;

const bird = {
    x: 80,
    y: 250,
    width: 34,
    height: 24,
    velocity: 0,
    gravity: 0.5,
    jumpStrength: -9,

    jump() {
        this.velocity = this.jumpStrength;
    },

    update() {
        this.velocity += this.gravity;
        this.y += this.velocity;

        if (this.y + this.height > canvas.height - 100) {
            this.y = canvas.height - 100 - this.height;
            gameOver();
        }

        if (this.y < 0) {
            this.y = 0;
            this.velocity = 0;
        }
    },

    draw() {
        ctx.fillStyle = '#FFD700';
        ctx.beginPath();
        ctx.arc(this.x + this.width / 2, this.y + this.height / 2, this.width / 2, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#FFA500';
        ctx.beginPath();
        ctx.moveTo(this.x + this.width, this.y + this.height / 2);
        ctx.lineTo(this.x + this.width + 10, this.y + this.height / 2 - 5);
        ctx.lineTo(this.x + this.width + 10, this.y + this.height / 2 + 5);
        ctx.fill();

        ctx.fillStyle = '#000';
        ctx.beginPath();
        ctx.arc(this.x + this.width / 2 + 5, this.y + this.height / 2 - 5, 3, 0, Math.PI * 2);
        ctx.fill();
    },

    reset() {
        this.y = 250;
        this.velocity = 0;
    }
};

const pipes = {
    width: 60,
    gap: 150,
    speed: 2,
    list: [],

    add() {
        const minHeight = 50;
        const maxHeight = canvas.height - 100 - this.gap - minHeight;
        const topHeight = Math.floor(Math.random() * (maxHeight - minHeight + 1)) + minHeight;

        this.list.push({
            x: canvas.width,
            topHeight: topHeight,
            bottomY: topHeight + this.gap,
            scored: false
        });
    },

    update() {
        if (frames % 90 === 0) {
            this.add();
        }

        for (let i = this.list.length - 1; i >= 0; i--) {
            this.list[i].x -= this.speed;

            if (!this.list[i].scored && this.list[i].x + this.width < bird.x) {
                this.list[i].scored = true;
                score++;
                scoreElement.textContent = score;
            }

            if (this.list[i].x + this.width < 0) {
                this.list.splice(i, 1);
            }
        }
    },

    draw() {
        ctx.fillStyle = '#2ecc71';
        ctx.strokeStyle = '#27ae60';
        ctx.lineWidth = 3;

        this.list.forEach(pipe => {
            ctx.fillRect(pipe.x, 0, this.width, pipe.topHeight);
            ctx.strokeRect(pipe.x, 0, this.width, pipe.topHeight);

            ctx.fillRect(pipe.x, pipe.bottomY, this.width, canvas.height - 100 - pipe.bottomY);
            ctx.strokeRect(pipe.x, pipe.bottomY, this.width, canvas.height - 100 - pipe.bottomY);

            ctx.fillStyle = '#27ae60';
            ctx.fillRect(pipe.x - 5, pipe.topHeight - 20, this.width + 10, 20);
            ctx.fillRect(pipe.x - 5, pipe.bottomY, this.width + 10, 20);
            ctx.fillStyle = '#2ecc71';
        });
    },

    checkCollision() {
        for (let pipe of this.list) {
            if (bird.x + bird.width > pipe.x &&
                bird.x < pipe.x + this.width) {

                if (bird.y < pipe.topHeight ||
                    bird.y + bird.height > pipe.bottomY) {
                    return true;
                }
            }
        }
        return false;
    },

    reset() {
        this.list = [];
    }
};

function drawGround() {
    ctx.fillStyle = '#dec481';
    ctx.fillRect(0, canvas.height - 100, canvas.width, 100);

    ctx.fillStyle = '#8B7355';
    for (let i = 0; i < canvas.width; i += 20) {
        ctx.fillRect(i, canvas.height - 100, 10, 5);
    }
}

function gameLoop() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = '#4ec0ca';
    ctx.fillRect(0, 0, canvas.width, canvas.height * 0.7);
    ctx.fillStyle = '#87ceeb';
    ctx.fillRect(0, canvas.height * 0.5, canvas.width, canvas.height * 0.2);

    drawGround();

    if (gameState === 'playing') {
        frames++;
        bird.update();
        pipes.update();

        if (pipes.checkCollision()) {
            gameOver();
        }
    }

    pipes.draw();
    bird.draw();

    requestAnimationFrame(gameLoop);
}

function startGame() {
    gameState = 'playing';
    score = 0;
    frames = 0;
    scoreElement.textContent = score;
    scoreElement.classList.remove('hidden');
    startScreen.classList.add('hidden');
    gameOverScreen.classList.add('hidden');
    bird.reset();
    pipes.reset();
}

function gameOver() {
    if (gameState !== 'playing') return;

    gameState = 'gameOver';
    finalScoreElement.textContent = score;
    gameOverScreen.classList.remove('hidden');
    scoreElement.classList.add('hidden');
}

function handleInput() {
    if (gameState === 'playing') {
        bird.jump();
    } else if (gameState === 'start' || gameState === 'gameOver') {
        startGame();
    }
}

document.addEventListener('keydown', (e) => {
    if (e.code === 'Space') {
        e.preventDefault();
        handleInput();
    }
});

canvas.addEventListener('click', handleInput);

gameLoop();
