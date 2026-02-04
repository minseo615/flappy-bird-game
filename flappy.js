const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const GRAVITY = 0.4;
const FLAP = -7;
const BIRD_SIZE = 30;
const PIPE_WIDTH = 60;
const PIPE_GAP = 150;
const SPEEDS = {
    easy: 1.5,
    normal: 2.5,
    hard: 3.5,
    hell: 5
};
let speed = SPEEDS.normal;
let birdY, birdV, pipes, score, gameOver, gameStarted;
let animationId;
let ranking = [];

// 구름 객체
const clouds = [];
const CLOUD_NUM = 5;
for (let i = 0; i < CLOUD_NUM; i++) {
    clouds.push({
        x: Math.random() * canvas.width,
        y: Math.random() * (canvas.height / 2),
        size: 40 + Math.random() * 40,
        speed: 0.3 + Math.random() * 0.7
    });
}

function moveClouds() {
    clouds.forEach(cloud => {
        cloud.x -= cloud.speed;
        if (cloud.x + cloud.size < 0) {
            cloud.x = canvas.width + Math.random() * 100;
            cloud.y = Math.random() * (canvas.height / 2);
            cloud.size = 40 + Math.random() * 40;
            cloud.speed = 0.3 + Math.random() * 0.7;
        }
    });
}

function drawSkyAndClouds() {
    // 하늘 그라데이션
    const grad = ctx.createLinearGradient(0, 0, 0, canvas.height);
    grad.addColorStop(0, '#87ceeb');
    grad.addColorStop(1, '#bde0fe');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    // 구름
    clouds.forEach(cloud => {
        ctx.save();
        ctx.globalAlpha = 0.7;
        ctx.fillStyle = '#fff';
        ctx.beginPath();
        ctx.ellipse(cloud.x, cloud.y, cloud.size, cloud.size * 0.6, 0, 0, Math.PI * 2);
        ctx.ellipse(cloud.x + cloud.size * 0.5, cloud.y + 5, cloud.size * 0.6, cloud.size * 0.4, 0, 0, Math.PI * 2);
        ctx.ellipse(cloud.x - cloud.size * 0.5, cloud.y + 10, cloud.size * 0.5, cloud.size * 0.3, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1.0;
        ctx.restore();
    });
}

function saveRanking() {
    localStorage.setItem('flappy_ranking', JSON.stringify(ranking));
}

function loadRanking() {
    const data = localStorage.getItem('flappy_ranking');
    if (data) ranking = JSON.parse(data);
    else ranking = [];
}

function updateRanking(newScore) {
    ranking.push(newScore);
    ranking.sort((a, b) => b - a);
    if (ranking.length > 5) ranking = ranking.slice(0, 5);
    saveRanking();
    renderRanking();
}

function renderRanking() {
    const list = document.getElementById('rankingList');
    list.innerHTML = '';
    ranking.forEach((s, i) => {
        const li = document.createElement('li');
        li.textContent = `${i + 1}위: ${s}점`;
        list.appendChild(li);
    });
}

function resetGame() {
    birdY = canvas.height / 2;
    birdV = 0;
    pipes = [];
    score = 0;
    gameOver = false;
    for (let i = 0; i < 3; i++) {
        pipes.push({
            x: 400 + i * 200,
            top: Math.random() * 250 + 50
        });
    }
    draw();
    document.getElementById('score').textContent = score;
}

function drawBird() {
    ctx.save();
    ctx.translate(80, birdY);
    ctx.rotate(Math.min(birdV / 10, 0.5));
    // 몸통(타원)
    ctx.fillStyle = '#ff0';
    ctx.beginPath();
    ctx.ellipse(0, 0, BIRD_SIZE * 0.6, BIRD_SIZE * 0.45, 0, 0, Math.PI * 2);
    ctx.fill();
    // 부리
    ctx.fillStyle = 'orange';
    ctx.beginPath();
    ctx.moveTo(BIRD_SIZE * 0.6, 0);
    ctx.lineTo(BIRD_SIZE * 0.9, -5);
    ctx.lineTo(BIRD_SIZE * 0.9, 5);
    ctx.closePath();
    ctx.fill();
    // 눈
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(BIRD_SIZE * 0.2, -BIRD_SIZE * 0.15, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#000';
    ctx.beginPath();
    ctx.arc(BIRD_SIZE * 0.2, -BIRD_SIZE * 0.15, 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
}

function drawPipes() {
    ctx.fillStyle = '#0f0';
    pipes.forEach(pipe => {
        ctx.fillRect(pipe.x, 0, PIPE_WIDTH, pipe.top);
        ctx.fillRect(pipe.x, pipe.top + PIPE_GAP, PIPE_WIDTH, canvas.height - pipe.top - PIPE_GAP);
    });
}

function drawScore() {
    document.getElementById('score').textContent = score;
}

function update() {
    if (!gameStarted || gameOver) return;
    birdV += GRAVITY;
    birdY += birdV;
    // 새가 바닥이나 천장에 닿으면 게임 오버
    if (birdY + BIRD_SIZE / 2 > canvas.height || birdY - BIRD_SIZE / 2 < 0) {
        gameOver = true;
        stopGame();
        setTimeout(() => showStartButton('게임 오버! 점수: ' + score), 100);
        updateRanking(score);
        return;
    }
    // 파이프 이동 및 충돌 체크
    pipes.forEach(pipe => {
        pipe.x -= speed;
        if (
            80 + BIRD_SIZE * 0.6 > pipe.x &&
            80 - BIRD_SIZE * 0.6 < pipe.x + PIPE_WIDTH &&
            (birdY - BIRD_SIZE * 0.45 < pipe.top || birdY + BIRD_SIZE * 0.45 > pipe.top + PIPE_GAP)
        ) {
            gameOver = true;
            stopGame();
            setTimeout(() => showStartButton('게임 오버! 점수: ' + score), 100);
            updateRanking(score);
        }
        if (!pipe.passed && pipe.x + PIPE_WIDTH < 80 - BIRD_SIZE * 0.6) {
            pipe.passed = true;
            score++;
        }
    });
    // 파이프 재생성
    if (pipes[0].x + PIPE_WIDTH < 0) {
        pipes.shift();
        pipes.push({
            x: pipes[pipes.length - 1].x + 200,
            top: Math.random() * 250 + 50
        });
    }
    moveClouds();
}

function draw() {
    drawSkyAndClouds();
    drawPipes();
    drawBird();
    drawScore();
}

function gameLoop() {
    update();
    draw();
    if (!gameOver && gameStarted) animationId = requestAnimationFrame(gameLoop);
}

function flap() {
    if (!gameStarted || gameOver) return;
    birdV = FLAP;
}

function startGame() {
    resetGame();
    gameStarted = true;
    document.getElementById('startBtn').style.display = 'none';
    gameLoop();
}

function stopGame() {
    cancelAnimationFrame(animationId);
    gameStarted = false;
}

function showStartButton(message) {
    const btn = document.getElementById('startBtn');
    btn.style.display = 'inline-block';
    btn.textContent = message ? message + ' 다시 시작' : '시작';
}

// 속도 조절 버튼 이벤트
function setSpeed(mode) {
    speed = SPEEDS[mode];
    document.querySelectorAll('.speed-btns button').forEach(btn => btn.style.background = '');
    document.getElementById(mode + 'Btn').style.background = '#444';
}
document.getElementById('easyBtn').addEventListener('click', () => setSpeed('easy'));
document.getElementById('normalBtn').addEventListener('click', () => setSpeed('normal'));
document.getElementById('hardBtn').addEventListener('click', () => setSpeed('hard'));
document.getElementById('hellBtn').addEventListener('click', () => setSpeed('hell'));

document.getElementById('startBtn').addEventListener('click', startGame);
document.addEventListener('keydown', e => {
    if (e.code === 'Space') flap();
});
canvas.addEventListener('mousedown', flap);

// 초기화
loadRanking();
renderRanking();
gameStarted = false;
speed = SPEEDS.normal;
setSpeed('normal');
resetGame();
showStartButton();
