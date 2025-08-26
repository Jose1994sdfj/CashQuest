export class Bullet {
    constructor(x, y, vx, vy, owner, damage, app) {
        this.x = x;
        this.y = y;
        this.vx = vx;
        this.vy = vy;
        this.owner = owner; // 'player' or 'enemy'
        this.damage = damage;
        this.app = app;
        
        this.radius = owner === 'player' ? 3 : 2;
        this.speed = Math.sqrt(vx * vx + vy * vy);
        
        // Visual properties
        this.color = owner === 'player' ? '#00ff88' : '#ff4444';
        this.trail = [];
        this.life = 300; // Bullet lifetime in frames
    }

    update() {
        this.x += this.vx;
        this.y += this.vy;
        
        // Add to trail
        this.trail.push({ x: this.x, y: this.y });
        if (this.trail.length > 5) {
            this.trail.shift();
        }
        
        // Reduce lifetime
        this.life--;
    }

    render(ctx) {
        this.renderTrail(ctx);
        this.renderBullet(ctx);
    }

    renderTrail(ctx) {
        if (this.trail.length < 2) return;
        
        ctx.save();
        ctx.strokeStyle = this.color;
        ctx.lineWidth = this.radius;
        ctx.globalAlpha = 0.3;
        
        ctx.beginPath();
        ctx.moveTo(this.trail[0].x, this.trail[0].y);
        
        for (let i = 1; i < this.trail.length; i++) {
            ctx.lineTo(this.trail[i].x, this.trail[i].y);
        }
        
        ctx.stroke();
        ctx.restore();
    }

    renderBullet(ctx) {
        ctx.save();
        
        // Glow effect
        ctx.shadowColor = this.color;
        ctx.shadowBlur = 5;
        
        // Main bullet
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        ctx.fill();
        
        // Inner core
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius * 0.5, 0, Math.PI * 2);
        ctx.fill();
        
        ctx.restore();
    }
}
