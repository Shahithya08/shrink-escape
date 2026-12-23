import { Game } from './game.js';

const LOGICAL_WIDTH = 960;
const LOGICAL_HEIGHT = 540;

const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d');
const stageContainer = document.querySelector('.stage-container');

function resizeCanvas() {
  const rect = stageContainer.getBoundingClientRect();
  const aspect = LOGICAL_WIDTH / LOGICAL_HEIGHT;

  let displayWidth = rect.width;
  let displayHeight = displayWidth / aspect;

  if (displayHeight > rect.height) {
    displayHeight = rect.height;
    displayWidth = displayHeight * aspect;
  }

  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.style.width = `${Math.floor(displayWidth)}px`;
  canvas.style.height = `${Math.floor(displayHeight)}px`;
  canvas.width = Math.floor(LOGICAL_WIDTH * dpr);
  canvas.height = Math.floor(LOGICAL_HEIGHT * dpr);

  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

const game = new Game(LOGICAL_WIDTH, LOGICAL_HEIGHT);

window.addEventListener('resize', resizeCanvas);
resizeCanvas();

let lastTime = performance.now();

function loop(now) {
  const dt = Math.min((now - lastTime) / 1000, 0.05);
  lastTime = now;

  game.update(dt);
  game.render(ctx);

  requestAnimationFrame(loop);
}

requestAnimationFrame(loop);
