export class Player {
  constructor(x, y) {
    this.baseW = 28;
    this.baseH = 42;
    this.shrunkScale = 0.48;

    this.x = x;
    this.y = y;
    this.vx = 0;
    this.vy = 0;

    this.isShrunk = false;
    this.visualScale = 1;
    this.facing = 1;
    this.runCycle = 0;
    this.squashX = 1;
    this.squashY = 1;

    this.onGround = false;
    this.coyoteTimer = 0;
    this.jumpBuffer = 0;
    this.blockedFlash = 0;
    this.transformRing = 0;
  }

  get scale() {
    return this.isShrunk ? this.shrunkScale : 1;
  }

  get w() {
    return this.baseW * this.scale;
  }

  get h() {
    return this.baseH * this.scale;
  }

  getHitbox() {
    return { x: this.x, y: this.y, w: this.w, h: this.h };
  }

  toggleShrink(platforms, particles, sound) {
    if (!this.isShrunk) {
      // Shrink: anchor at bottom-center
      const oldW = this.w;
      const oldH = this.h;
      this.isShrunk = true;
      this.x += (oldW - this.w) / 2;
      this.y += oldH - this.h;
      this.transformRing = 1;
      sound.shrink();
      particles.burst(this.x + this.w / 2, this.y + this.h / 2, '#a78bfa', 14, 140);
      return true;
    }

    // Grow: check if there is enough clearance above and around
    const newW = this.baseW;
    const newH = this.baseH;
    const testX = this.x - (newW - this.w) / 2;
    const testY = this.y - (newH - this.h);

    if (this.collidesAny(testX, testY, newW, newH, platforms)) {
      this.blockedFlash = 0.25;
      sound.blocked();
      return false;
    }

    this.x = testX;
    this.y = testY;
    this.isShrunk = false;
    this.transformRing = 1;
    sound.grow();
    particles.burst(this.x + this.w / 2, this.y + this.h / 2, '#38bdf8', 14, 140);
    return true;
  }

  collidesAny(x, y, w, h, platforms) {
    for (const p of platforms) {
      if (x < p.x + p.w && x + w > p.x && y < p.y + p.h && y + h > p.y) {
        return true;
      }
    }
    return false;
  }

  update(dt, keys, platforms, particles, sound) {
    const moveSpeed = this.isShrunk ? 265 : 300;
    const accel = this.onGround ? 2800 : 1900;
    const gravity = this.isShrunk ? 1150 : 1350;
    const jumpForce = this.isShrunk ? -450 : -540;

    // Horizontal movement
    let targetVx = 0;
    if (keys.left) {
      targetVx -= moveSpeed;
      this.facing = -1;
    }
    if (keys.right) {
      targetVx += moveSpeed;
      this.facing = 1;
    }

    if (this.vx < targetVx) {
      this.vx = Math.min(targetVx, this.vx + accel * dt);
    } else if (this.vx > targetVx) {
      this.vx = Math.max(targetVx, this.vx - accel * dt);
    }

    // Coyote time & jump buffering
    if (this.onGround) {
      this.coyoteTimer = 0.1;
    } else {
      this.coyoteTimer = Math.max(0, this.coyoteTimer - dt);
    }

    if (keys.jumpPressed) {
      this.jumpBuffer = 0.1;
    } else {
      this.jumpBuffer = Math.max(0, this.jumpBuffer - dt);
    }

    if (this.jumpBuffer > 0 && this.coyoteTimer > 0) {
      this.vy = jumpForce;
      this.onGround = false;
      this.coyoteTimer = 0;
      this.jumpBuffer = 0;
      this.squashX = 0.84;
      this.squashY = 1.18;
      sound.jump();
      particles.burst(
        this.x + this.w / 2,
        this.y + this.h,
        this.isShrunk ? '#a78bfa' : '#38bdf8',
        6,
        70
      );
    }

    // Variable jump height
    if (!keys.jump && this.vy < -180) {
      this.vy *= 0.92;
    }

    // Gravity
    this.vy = Math.min(900, this.vy + gravity * dt);

    // Move & resolve X
    this.x += this.vx * dt;
    for (const p of platforms) {
      if (this.x < p.x + p.w && this.x + this.w > p.x && this.y < p.y + p.h && this.y + this.h > p.y) {
        if (this.vx > 0) {
          this.x = p.x - this.w;
        } else if (this.vx < 0) {
          this.x = p.x + p.w;
        }
        this.vx = 0;
      }
    }

    // Move & resolve Y
    const wasOnGround = this.onGround;
    this.y += this.vy * dt;
    this.onGround = false;
    for (const p of platforms) {
      if (this.x < p.x + p.w && this.x + this.w > p.x && this.y < p.y + p.h && this.y + this.h > p.y) {
        if (this.vy > 0) {
          this.y = p.y - this.h;
          if (!wasOnGround && this.vy > 180) {
            this.squashX = 1.18;
            this.squashY = 0.84;
          }
          this.vy = 0;
          this.onGround = true;
        } else if (this.vy < 0) {
          this.y = p.y + p.h;
          this.vy = 0;
        }
      }
    }

    // Running & squash/stretch animations
    if (this.onGround && Math.abs(this.vx) > 25) {
      this.runCycle += dt * 14;
    } else {
      this.runCycle = 0;
    }
    this.squashX += (1 - this.squashX) * Math.min(1, dt * 14);
    this.squashY += (1 - this.squashY) * Math.min(1, dt * 14);

    // Smooth visual scale
    this.visualScale += (this.scale - this.visualScale) * Math.min(1, dt * 18);
    if (this.blockedFlash > 0) {
      this.blockedFlash = Math.max(0, this.blockedFlash - dt);
    }
    if (this.transformRing > 0) {
      this.transformRing = Math.max(0, this.transformRing - dt * 3.5);
    }
  }

  render(ctx) {
    const runBob = this.onGround && Math.abs(this.vx) > 25 ? Math.abs(Math.sin(this.runCycle)) * 2.5 : 0;
    const drawW = this.baseW * this.visualScale * this.squashX;
    const drawH = this.baseH * this.visualScale * this.squashY;
    const drawX = this.x + (this.w - drawW) / 2;
    const drawY = this.y + (this.h - drawH) - runBob;

    const primaryColor =
      this.blockedFlash > 0 ? '#fb7185' : this.isShrunk ? '#a78bfa' : '#38bdf8';

    ctx.save();
    ctx.shadowColor = primaryColor;
    ctx.shadowBlur = 14;

    // Transformation pulse ring
    if (this.transformRing > 0) {
      const cx = drawX + drawW / 2;
      const cy = drawY + drawH / 2;
      const radius = (1 - this.transformRing) * 28 + 8;
      ctx.save();
      ctx.globalAlpha = this.transformRing * 0.7;
      ctx.strokeStyle = primaryColor;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Body
    ctx.fillStyle = primaryColor;
    this.roundRect(ctx, drawX, drawY, drawW, drawH, 6 * this.visualScale);
    ctx.fill();

    // Inner core highlight
    ctx.shadowBlur = 0;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.25)';
    this.roundRect(
      ctx,
      drawX + 3 * this.visualScale,
      drawY + 3 * this.visualScale,
      drawW - 6 * this.visualScale,
      drawH - 6 * this.visualScale,
      4 * this.visualScale
    );
    ctx.fill();

    // Visor / eye
    const eyeW = 8 * this.visualScale;
    const eyeH = 5 * this.visualScale;
    const eyeX =
      this.facing > 0
        ? drawX + drawW - eyeW - 4 * this.visualScale
        : drawX + 4 * this.visualScale;
    const eyeY = drawY + 9 * this.visualScale;

    ctx.fillStyle = '#090d16';
    this.roundRect(ctx, eyeX, eyeY, eyeW, eyeH, 2 * this.visualScale);
    ctx.fill();

    ctx.restore();
  }

  roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }
}
