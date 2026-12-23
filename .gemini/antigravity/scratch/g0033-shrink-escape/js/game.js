import { SoundEngine } from './audio.js';
import { LEVELS } from './level.js';
import { ParticleSystem } from './particles.js';
import { Player } from './player.js';

export class Game {
  constructor(width, height) {
    this.width = width;
    this.height = height;
    this.sound = new SoundEngine();
    this.particles = new ParticleSystem();

    this.state = 'start'; // 'start' | 'playing' | 'victory'
    this.selectedLevel = 0;
    this.levelIndex = 0;
    this.score = 0;
    this.transformations = 0;
    this.levelTimeLimit = 60;
    this.timeLeft = this.levelTimeLimit;
    this.elapsedTime = 0;
    this.menuTime = 0;
    this.menuOrbs = Array.from({ length: 18 }, (_, i) => ({
      x: ((i * 137) % width),
      y: ((i * 89) % height),
      r: 2 + (i % 4) * 1.5,
      speed: 14 + (i % 5) * 6,
      color: i % 2 === 0 ? '#38bdf8' : '#a78bfa',
      alpha: 0.18 + (i % 3) * 0.1,
    }));
    this.totalCoresCollected = 0;
    this.totalCoresAvailable = LEVELS.reduce((sum, lvl) => sum + lvl.cores.length, 0);

    this.shakeTime = 0;
    this.shakeIntensity = 0;
    this.transitionAlpha = 0;

    this.keys = {
      left: false,
      right: false,
      jump: false,
      jumpPressed: false,
    };

    this.level = null;
    this.player = null;

    this.bindUI();
    this.bindInput();
    this.loadLevel(0);
  }

  bindUI() {
    this.hudLevel = document.getElementById('hud-level');
    this.hudScore = document.getElementById('hud-score');
    this.hudSize = document.getElementById('hud-size');
    this.hudTime = document.getElementById('hud-time');
    this.muteIcon = document.getElementById('mute-icon');

    this.overlayStart = document.getElementById('overlay-start');
    this.overlayLevelComplete = document.getElementById('overlay-level-complete');
    this.overlayGameOver = document.getElementById('overlay-gameover');
    this.overlayVictory = document.getElementById('overlay-victory');
    this.goReason = document.getElementById('go-reason');
    this.goScore = document.getElementById('go-score');
    this.goSector = document.getElementById('go-sector');
    this.lcTitle = document.getElementById('lc-title');
    this.lcTime = document.getElementById('lc-time');
    this.lcCores = document.getElementById('lc-cores');
    this.finalTime = document.getElementById('final-time');
    this.finalCores = document.getElementById('final-cores');

    this.btnStart = document.getElementById('btn-start');
    this.btnStart.addEventListener('click', () => {
      this.sound.init();
      this.startGame(this.selectedLevel);
    });

    const levelCards = document.querySelectorAll('.level-card');
    levelCards.forEach((card) => {
      card.addEventListener('click', () => {
        levelCards.forEach((c) => c.classList.remove('selected'));
        card.classList.add('selected');
        this.selectedLevel = Number(card.dataset.level) || 0;
        const num = String(this.selectedLevel + 1).padStart(2, '0');
        this.btnStart.textContent = `Play Sector ${num}`;
      });
    });

    document.getElementById('btn-menu').addEventListener('click', () => {
      this.sound.init();
      this.showMainMenu();
    });

    document.getElementById('btn-next-level').addEventListener('click', () => {
      this.sound.init();
      this.overlayLevelComplete.classList.remove('active');
      this.state = 'playing';
      this.loadLevel(this.levelIndex + 1);
    });

    document.getElementById('btn-retry-sector').addEventListener('click', () => {
      this.sound.init();
      this.overlayGameOver.classList.remove('active');
      this.state = 'playing';
      this.loadLevel(this.levelIndex);
    });

    document.getElementById('btn-go-menu').addEventListener('click', () => {
      this.sound.init();
      this.showMainMenu();
    });

    document.getElementById('btn-play-again').addEventListener('click', () => {
      this.sound.init();
      this.restartAll();
    });

    document.getElementById('btn-restart').addEventListener('click', () => {
      this.sound.init();
      if (this.state === 'playing' || this.state === 'gameover') {
        this.overlayGameOver.classList.remove('active');
        this.state = 'playing';
        this.loadLevel(this.levelIndex);
      }
    });

    document.getElementById('btn-restart-all').addEventListener('click', () => {
      this.sound.init();
      this.restartAll();
    });

    document.getElementById('btn-mute').addEventListener('click', () => {
      this.sound.init();
      const muted = this.sound.toggleMute();
      this.muteIcon.textContent = muted ? '🔇' : '🔊';
    });

    document.getElementById('volume-slider').addEventListener('input', (e) => {
      this.sound.init();
      this.sound.setVolume(parseFloat(e.target.value));
    });
  }

  bindInput() {
    window.addEventListener('keydown', (e) => {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
        e.preventDefault();
      }

      if (e.code === 'KeyA' || e.code === 'ArrowLeft') this.keys.left = true;
      if (e.code === 'KeyD' || e.code === 'ArrowRight') this.keys.right = true;

      if (e.code === 'KeyW' || e.code === 'ArrowUp' || e.code === 'Space') {
        if (!this.keys.jump) {
          this.keys.jumpPressed = true;
        }
        this.keys.jump = true;
      }

      if (
        (e.code === 'ShiftLeft' || e.code === 'ShiftRight' || e.code === 'KeyS' || e.code === 'ArrowDown') &&
        !e.repeat &&
        this.state === 'playing'
      ) {
        this.sound.init();
        if (this.player.toggleShrink(this.level.platforms, this.particles, this.sound)) {
          this.transformations += 1;
        }
        this.updateSizeHUD();
      }

      if (e.code === 'KeyR' && !e.repeat && this.state === 'playing') {
        this.loadLevel(this.levelIndex);
      }

      if (e.code === 'KeyM' && !e.repeat) {
        this.sound.init();
        const muted = this.sound.toggleMute();
        this.muteIcon.textContent = muted ? '🔇' : '🔊';
      }

      if (e.code === 'Enter' && this.state === 'start') {
        this.sound.init();
        this.startGame();
      }
    });

    window.addEventListener('keyup', (e) => {
      if (e.code === 'KeyA' || e.code === 'ArrowLeft') this.keys.left = false;
      if (e.code === 'KeyD' || e.code === 'ArrowRight') this.keys.right = false;
      if (e.code === 'KeyW' || e.code === 'ArrowUp' || e.code === 'Space') this.keys.jump = false;
    });

    this.bindTouchControls();
  }

  bindTouchControls() {
    const bindHold = (id, keyName) => {
      const el = document.getElementById(id);
      if (!el) return;
      const onDown = (e) => {
        e.preventDefault();
        if (keyName === 'jump' && !this.keys.jump) {
          this.keys.jumpPressed = true;
        }
        this.keys[keyName] = true;
      };
      const onUp = (e) => {
        e.preventDefault();
        this.keys[keyName] = false;
      };
      el.addEventListener('pointerdown', onDown);
      el.addEventListener('pointerup', onUp);
      el.addEventListener('pointerleave', onUp);
      el.addEventListener('pointercancel', onUp);
    };

    bindHold('touch-left', 'left');
    bindHold('touch-right', 'right');
    bindHold('touch-jump', 'jump');

    const shrinkBtn = document.getElementById('touch-shrink');
    if (shrinkBtn) {
      shrinkBtn.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        if (this.state === 'playing') {
          this.sound.init();
          if (this.player.toggleShrink(this.level.platforms, this.particles, this.sound)) {
            this.transformations += 1;
          }
          this.updateSizeHUD();
        }
      });
    }
  }

  showMainMenu() {
    this.state = 'start';
    this.overlayLevelComplete.classList.remove('active');
    this.overlayGameOver.classList.remove('active');
    this.overlayVictory.classList.remove('active');
    this.overlayStart.classList.add('active');
  }

  startGame(startIndex = 0) {
    this.state = 'playing';
    this.sound.startMusic();
    this.overlayStart.classList.remove('active');
    this.overlayLevelComplete.classList.remove('active');
    this.overlayGameOver.classList.remove('active');
    this.overlayVictory.classList.remove('active');
    this.score = 0;
    this.elapsedTime = 0;
    this.totalCoresCollected = 0;
    this.loadLevel(startIndex);
  }

  restartAll() {
    this.startGame();
  }

  loadLevel(index) {
    this.levelIndex = index;
    const template = LEVELS[index];
    this.level = {
      name: template.name,
      hint: template.hint,
      spawn: { ...template.spawn },
      portal: { ...template.portal },
      platforms: template.platforms.map((p) => ({
        ...p,
        originX: p.x,
        originY: p.y,
        dx: 0,
        dy: 0,
      })),
      hazards: template.hazards.map((h) => ({
        ...h,
        originX: h.x,
        originY: h.y,
      })),
      targets: (template.targets || []).map((t) => ({ ...t, activated: false })),
      cores: template.cores.map((c) => ({ ...c, collected: false })),
    };

    this.player = new Player(this.level.spawn.x, this.level.spawn.y);
    this.timeLeft = this.levelTimeLimit;
    this.transformations = 0;
    this.particles.clear();
    this.transitionAlpha = 0.6;
    this.updateHUD();
  }

  updateHUD() {
    this.hudLevel.textContent = `${this.levelIndex + 1} / ${LEVELS.length}`;
    this.hudScore.textContent = String(this.score);
    this.hudTime.textContent = this.formatTime(this.timeLeft);
    this.updateSizeHUD();
  }

  updateSizeHUD() {
    if (this.player.isShrunk) {
      this.hudSize.textContent = 'TINY';
      this.hudSize.className = 'stat-value size-shrunk';
    } else {
      this.hudSize.textContent = 'LARGE';
      this.hudSize.className = 'stat-value size-normal';
    }
  }

  formatTime(seconds) {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    const tenths = Math.floor((seconds * 10) % 10);
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}.${tenths}`;
  }

  triggerShake(intensity = 6, duration = 0.2) {
    this.shakeIntensity = intensity;
    this.shakeTime = duration;
  }

  update(dt) {
    this.particles.update(dt);

    if (this.transitionAlpha > 0) {
      this.transitionAlpha = Math.max(0, this.transitionAlpha - dt * 2.2);
    }

    if (this.shakeTime > 0) {
      this.shakeTime = Math.max(0, this.shakeTime - dt);
    }

    if (this.state !== 'playing') {
      this.menuTime += dt;
      for (const orb of this.menuOrbs) {
        orb.y -= orb.speed * dt;
        if (orb.y < -20) {
          orb.y = this.height + 20;
        }
      }
      return;
    }

    this.elapsedTime += dt;
    this.timeLeft = Math.max(0, this.timeLeft - dt);
    this.hudTime.textContent = this.formatTime(this.timeLeft);

    if (this.timeLeft <= 0) {
      this.handleDeath('Time expired.');
      return;
    }

    const now = performance.now() / 1000;

    // Update moving platforms
    for (const p of this.level.platforms) {
      const prevX = p.x;
      const prevY = p.y;
      if (p.moveX) {
        p.x = p.originX + Math.sin(now * (p.speed || 1.5)) * p.moveX;
      }
      if (p.moveY) {
        p.y = p.originY + Math.sin(now * (p.speed || 1.5)) * p.moveY;
      }
      p.dx = p.x - prevX;
      p.dy = p.y - prevY;
    }

    // Update sliding hazards
    for (const h of this.level.hazards) {
      if (h.moveX) {
        h.x = h.originX + Math.sin(now * (h.speed || 2)) * h.moveX;
      }
      if (h.moveY) {
        h.y = h.originY + Math.sin(now * (h.speed || 2)) * h.moveY;
      }
    }

    // Carry player if standing on a moving platform
    if (this.player.onGround) {
      const pBox = this.player.getHitbox();
      for (const p of this.level.platforms) {
        if (p.dx === 0 && p.dy === 0) continue;
        const onTop =
          Math.abs(pBox.y + pBox.h - (p.y - p.dy)) <= 3 &&
          pBox.x + pBox.w > p.x - p.dx &&
          pBox.x < p.x - p.dx + p.w;
        if (onTop) {
          this.player.x += p.dx;
          this.player.y += p.dy;
          break;
        }
      }
    }

    this.player.update(dt, this.keys, this.level.platforms, this.particles, this.sound);
    this.keys.jumpPressed = false;

    // Check core collection
    const pBox = this.player.getHitbox();
    for (const core of this.level.cores) {
      if (core.collected) continue;
      const dx = pBox.x + pBox.w / 2 - core.x;
      const dy = pBox.y + pBox.h / 2 - core.y;
      const dist = Math.hypot(dx, dy);
      if (dist < pBox.w / 2 + 12) {
        core.collected = true;
        this.totalCoresCollected += 1;
        this.score += 100;
        this.sound.collect();
        this.particles.burst(core.x, core.y, '#34d399', 14, 130);
        this.updateHUD();
      }
    }

    // Check hazard collision or falling out of bounds
    if (pBox.y > this.height + 40) {
      this.handleDeath();
      return;
    }

    for (const hazard of this.level.hazards) {
      if (!this.isHazardActive(hazard, now)) continue;
      if (
        pBox.x < hazard.x + hazard.w &&
        pBox.x + pBox.w > hazard.x &&
        pBox.y < hazard.y + hazard.h &&
        pBox.y + pBox.h > hazard.y
      ) {
        this.handleDeath();
        return;
      }
    }

    // Check form-specific targets
    for (const target of this.level.targets) {
      if (target.activated) continue;
      const formMatches =
        (target.form === 'large' && !this.player.isShrunk) ||
        (target.form === 'tiny' && this.player.isShrunk);
      if (!formMatches) continue;

      if (
        pBox.x < target.x + target.w &&
        pBox.x + pBox.w > target.x &&
        pBox.y < target.y + target.h + 4 &&
        pBox.y + pBox.h > target.y - 4
      ) {
        target.activated = true;
        this.score += 150;
        this.sound.collect();
        this.particles.burst(target.x + target.w / 2, target.y, '#34d399', 16, 140);
        this.updateHUD();
      }
    }

    // Check portal collision (only if all targets are activated)
    const allTargetsActive = this.level.targets.every((t) => t.activated);
    const portal = this.level.portal;
    const dx = pBox.x + pBox.w / 2 - portal.x;
    const dy = pBox.y + pBox.h / 2 - portal.y;
    if (allTargetsActive && Math.hypot(dx, dy) < 28) {
      this.sound.portal();
      const timeBonus = Math.round(this.timeLeft) * 10;
      const efficiencyBonus = Math.max(0, 200 - this.transformations * 25);
      this.score += 250 + timeBonus + efficiencyBonus;
      this.updateHUD();
      if (this.levelIndex + 1 < LEVELS.length) {
        this.state = 'level_complete';
        const num = String(this.levelIndex + 1).padStart(2, '0');
        const collectedInLevel = this.level.cores.filter((c) => c.collected).length;
        this.lcTitle.textContent = `Sector ${num} Complete`;
        this.lcTime.textContent = this.formatTime(this.elapsedTime);
        this.lcCores.textContent = `${collectedInLevel} / ${this.level.cores.length}`;
        this.overlayLevelComplete.classList.add('active');
      } else {
        this.state = 'victory';
        this.finalTime.textContent = this.formatTime(this.elapsedTime);
        this.finalCores.textContent = `${this.totalCoresCollected} / ${this.totalCoresAvailable}`;
        this.overlayVictory.classList.add('active');
      }
    }
  }

  isHazardActive(hazard, time) {
    if (!hazard.cycle) return true;
    const duty = hazard.duty ?? 0.5;
    return (time % hazard.cycle) < hazard.cycle * duty;
  }

  handleDeath(reason = 'Security hazard detected.') {
    const pBox = this.player.getHitbox();
    this.particles.burst(pBox.x + pBox.w / 2, pBox.y + pBox.h / 2, '#fb7185', 22, 180);
    this.sound.hit();
    this.triggerShake(7, 0.22);
    this.state = 'gameover';
    this.goReason.textContent = reason;
    this.goScore.textContent = String(this.score);
    this.goSector.textContent = String(this.levelIndex + 1).padStart(2, '0');
    this.overlayGameOver.classList.add('active');
  }

  render(ctx) {
    ctx.save();

    if (this.shakeTime > 0) {
      const sx = (Math.random() - 0.5) * this.shakeIntensity * 2;
      const sy = (Math.random() - 0.5) * this.shakeIntensity * 2;
      ctx.translate(sx, sy);
    }

    // Background
    ctx.fillStyle = '#080c15';
    ctx.fillRect(0, 0, this.width, this.height);

    this.renderGrid(ctx);

    if (this.state === 'start') {
      this.renderMenuBackground(ctx);
      ctx.restore();
      return;
    }

    this.renderBackgroundElements(ctx);
    this.renderLevel(ctx);
    this.particles.render(ctx);
    this.player.render(ctx);

    // Level name & hint
    ctx.fillStyle = 'rgba(148, 163, 184, 0.85)';
    ctx.font = '600 12px Inter, system-ui, sans-serif';
    ctx.fillText(this.level.name.toUpperCase(), 20, 28);

    if (this.level.hint) {
      ctx.fillStyle = 'rgba(148, 163, 184, 0.65)';
      ctx.font = '400 12px Inter, system-ui, sans-serif';
      ctx.fillText(this.level.hint, 20, 46);
    }

    // Fade transition
    if (this.transitionAlpha > 0) {
      ctx.fillStyle = `rgba(8, 12, 21, ${this.transitionAlpha})`;
      ctx.fillRect(0, 0, this.width, this.height);
    }

    ctx.restore();
  }

  renderMenuBackground(ctx) {
    const t = this.menuTime;

    // Soft ambient radial glows
    const grad1 = ctx.createRadialGradient(220, 160, 10, 220, 160, 260);
    grad1.addColorStop(0, 'rgba(56, 189, 248, 0.16)');
    grad1.addColorStop(1, 'rgba(56, 189, 248, 0)');
    ctx.fillStyle = grad1;
    ctx.fillRect(0, 0, this.width, this.height);

    const grad2 = ctx.createRadialGradient(740, 380, 10, 740, 380, 280);
    grad2.addColorStop(0, 'rgba(167, 139, 250, 0.16)');
    grad2.addColorStop(1, 'rgba(167, 139, 250, 0)');
    ctx.fillStyle = grad2;
    ctx.fillRect(0, 0, this.width, this.height);

    // Floating geometric platforms & laser accents
    ctx.fillStyle = 'rgba(22, 32, 51, 0.7)';
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.2)';
    ctx.lineWidth = 1.5;

    const decoPlatforms = [
      { x: 60, y: 420 + Math.sin(t * 0.9) * 6, w: 180, h: 18 },
      { x: 720, y: 150 + Math.cos(t * 0.8) * 6, w: 170, h: 18 },
      { x: 700, y: 440 + Math.sin(t * 1.1) * 5, w: 200, h: 18 },
    ];
    for (const p of decoPlatforms) {
      ctx.fillRect(p.x, p.y, p.w, p.h);
      ctx.strokeRect(p.x, p.y, p.w, p.h);
    }

    // Drifting energy particles
    for (const orb of this.menuOrbs) {
      ctx.globalAlpha = orb.alpha;
      ctx.fillStyle = orb.color;
      ctx.beginPath();
      ctx.arc(orb.x, orb.y, orb.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  renderGrid(ctx) {
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.03)';
    ctx.lineWidth = 1;
    const step = 40;

    ctx.beginPath();
    for (let x = 0; x <= this.width; x += step) {
      ctx.moveTo(x, 0);
      ctx.lineTo(x, this.height);
    }
    for (let y = 0; y <= this.height; y += step) {
      ctx.moveTo(0, y);
      ctx.lineTo(this.width, y);
    }
    ctx.stroke();
  }

  renderBackgroundElements(ctx) {
    // Subtle facility support columns
    ctx.fillStyle = 'rgba(255, 255, 255, 0.018)';
    for (let x = 140; x < this.width - 100; x += 220) {
      ctx.fillRect(x, 0, 28, this.height);
    }

    // Soft ambient glow around the exit portal
    const portal = this.level.portal;
    const glow = ctx.createRadialGradient(portal.x, portal.y, 8, portal.x, portal.y, 130);
    glow.addColorStop(0, 'rgba(56, 189, 248, 0.14)');
    glow.addColorStop(1, 'rgba(56, 189, 248, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(portal.x - 130, portal.y - 130, 260, 260);
  }

  renderLevel(ctx) {
    const time = performance.now() / 1000;

    // Ground, platforms, and boundaries
    for (const p of this.level.platforms) {
      const isBoundary = p.w <= 30 && p.h >= 400;
      const isGround = p.y >= 460 && p.h >= 60;

      ctx.fillStyle = isBoundary ? '#0f172a' : isGround ? '#131c2e' : '#162033';
      ctx.fillRect(p.x, p.y, p.w, p.h);

      ctx.strokeStyle = isBoundary ? 'rgba(148, 163, 184, 0.16)' : 'rgba(56, 189, 248, 0.22)';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(p.x + 0.5, p.y + 0.5, p.w - 1, p.h - 1);

      // Subtle top highlight for walkable surfaces
      if (!isBoundary) {
        ctx.fillStyle = isGround ? 'rgba(56, 189, 248, 0.2)' : 'rgba(56, 189, 248, 0.16)';
        ctx.fillRect(p.x, p.y, p.w, 3);
      }
    }

    // Hazards (lasers / spikes, including timed laser gates)
    for (const h of this.level.hazards) {
      const active = this.isHazardActive(h, time);
      if (!active) {
        ctx.fillStyle = 'rgba(251, 113, 133, 0.16)';
        ctx.fillRect(h.x, h.y, h.w, h.h);
        continue;
      }
      const pulse = 0.75 + 0.25 * Math.sin(time * 8);
      ctx.fillStyle = `rgba(251, 113, 133, ${0.85 * pulse})`;
      ctx.fillRect(h.x, h.y, h.w, h.h);

      ctx.shadowColor = '#fb7185';
      ctx.shadowBlur = 12;
      ctx.fillStyle = 'rgba(255, 228, 230, 0.9)';
      ctx.fillRect(h.x + 2, h.y + 2, Math.max(1, h.w - 4), Math.max(1, h.h - 4));
      ctx.shadowBlur = 0;
    }

    // Form-specific targets
    for (const t of this.level.targets) {
      const color = t.activated
        ? '#34d399'
        : t.form === 'large'
        ? '#38bdf8'
        : '#a78bfa';
      ctx.save();
      ctx.fillStyle = color;
      ctx.shadowColor = color;
      ctx.shadowBlur = t.activated ? 12 : 6;
      ctx.fillRect(t.x, t.y, t.w, t.h);
      ctx.shadowBlur = 0;
      ctx.font = '700 9px JetBrains Mono, monospace';
      ctx.textAlign = 'center';
      ctx.fillText(t.activated ? 'OK' : t.form.toUpperCase(), t.x + t.w / 2, t.y - 6);
      ctx.restore();
    }

    // Cores
    for (const c of this.level.cores) {
      if (c.collected) continue;
      const bob = Math.sin(time * 4 + c.x * 0.05) * 4;
      ctx.save();
      ctx.translate(c.x, c.y + bob);
      ctx.rotate(time * 2);

      ctx.shadowColor = '#34d399';
      ctx.shadowBlur = 14;
      ctx.fillStyle = '#34d399';
      ctx.fillRect(-6, -6, 12, 12);

      ctx.fillStyle = '#ecfdf5';
      ctx.fillRect(-3, -3, 6, 6);
      ctx.restore();
    }

    // Exit Portal
    const portal = this.level.portal;
    const portalUnlocked = this.level.targets.every((t) => t.activated);
    ctx.save();
    ctx.translate(portal.x, portal.y);

    if (portalUnlocked) {
      ctx.shadowColor = '#38bdf8';
      ctx.shadowBlur = 20;
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, 0, 18 + Math.sin(time * 4) * 2, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = '#a78bfa';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, 11, time * 3, time * 3 + Math.PI * 1.4);
      ctx.stroke();

      ctx.fillStyle = 'rgba(56, 189, 248, 0.25)';
      ctx.beginPath();
      ctx.arc(0, 0, 14, 0, Math.PI * 2);
      ctx.fill();

      ctx.shadowBlur = 0;
      ctx.fillStyle = '#38bdf8';
      ctx.font = '700 10px JetBrains Mono, monospace';
      ctx.textAlign = 'center';
      ctx.fillText('EXIT', 0, -26);
    } else {
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.35)';
      ctx.lineWidth = 2;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.arc(0, 0, 18, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.fillStyle = 'rgba(148, 163, 184, 0.5)';
      ctx.font = '700 10px JetBrains Mono, monospace';
      ctx.textAlign = 'center';
      ctx.fillText('LOCKED', 0, -26);
    }
    ctx.restore();
  }
}
