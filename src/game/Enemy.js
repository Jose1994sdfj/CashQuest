import { Bullet } from './Bullet.js';

export class Enemy {
    constructor(x, y, type, wave, app) {
        this.x = x;
        this.y = y;
        this.type = type;
        this.wave = wave;
        this.app = app;
        
        this.setupEnemyStats();
        
        this.shootCooldown = 0;
        this.movePattern = 0;
        this.moveTimer = 0;
        
        // Visual properties
        this.angle = 0;
        this.pulseScale = 1;
    }

    setupEnemyStats() {
        const baseStats = {
            basic: {
                health: 1,
                speed: 1.5,
                radius: 12,
                scoreValue: 10,
                color: '#e91e63',
                shootRate: 180 // 3 seconds
            },
            fast: {
                health: 1,
                speed: 3,
                radius: 10,
                scoreValue: 20,
                color: '#ff5722',
                shootRate: 120 // 2 seconds
            },
            tank: {
                health: 3,
                speed: 0.8,
                radius: 18,
                scoreValue: 50,
                color: '#9c27b0',
                shootRate: 90 // 1.5 seconds
            },
            boss: {
                health: 10,
                speed: 1,
                radius: 30,
                scoreValue: 200,
                color: '#ff9800',
                shootRate: 60 // 1 second
            }
        };

        const stats = baseStats[this.type] || baseStats.basic;
        
        // Scale with wave
        this.health = Math.floor(stats.health * (1 + this.wave * 0.2));
        this.maxHealth = this.health;
        this.speed = stats.speed * (1 + this.wave * 0.1);
        this.radius = stats.radius;
        this.scoreValue = Math.floor(stats.scoreValue * (1 + this.wave * 0.3));
        this.color = stats.color;
        this.shootRate = Math.max(30, stats.shootRate - this.wave * 5);
        
        // Movement patterns
        this.movePattern = Math.floor(Math.random() * 3);
    }

    update() {
        this.updateMovement();
        this.updateShooting();
        this.updateVisuals();
    }

    updateMovement() {
        this.moveTimer++;
        
        switch (this.movePattern) {
            case 0: // Straight down
                this.y += this.speed;
                break;
            case 1: // Sine wave
                this.y += this.speed;
                this.x += Math.sin(this.moveTimer * 0.05) * 2;
                break;
            case 2: // Zigzag
                this.y += this.speed;
                if (this.moveTimer % 60 < 30) {
                    this.x += this.speed * 0.5;
                } else {
                    this.x -= this.speed * 0.5;
                }
                break;
        }
        
        // Keep enemies in bounds horizontally
        if (this.x < this.radius) {
            this.x = this.radius;
            this.movePattern = 0; // Switch to straight movement
        } else if (this.x > this.app.game.canvas.width - this.radius) {
            this.x = this.app.game.canvas.width - this.radius;
            this.movePattern = 0;
        }
    }

    updateShooting() {
        this.shootCooldown--;
        
        if (this.shootCooldown <= 0 && this.y > 50) {
            this.shoot();
            this.shootCooldown = this.shootRate + Math.random() * 30;
        }
    }

    updateVisuals() {
        this.angle += 0.02;
        this.pulseScale = 1 + Math.sin(this.moveTimer * 0.1) * 0.1;
    }

    shoot() {
        const player = this.app.game.player;
        if (!player) return;
        
        // Calculate direction to player
        const dx = player.x - this.x;
        const dy = player.y - this.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        
        if (distance > 0) {
            const speed = 3;
            const vx = (dx / distance) * speed;
            const vy = (dy / distance) * speed;
            
            const bullet = new Bullet(this.x, this.y + 10, vx, vy, 'enemy', 1, this.app);
            this.app.game.addBullet(bullet);
        }
    }

    takeDamage(amount) {
        this.health -= amount;
        
        // Create damage feedback
        this.app.game.createParticles(this.x, this.y, '#ffeb3b', 3);
        
        if (this.health <= 0) {
            return true; // Enemy destroyed
        }
        
        return false;
    }

    render(ctx) {
        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.scale(this.pulseScale, this.pulseScale);
        ctx.rotate(this.angle);
        
        this.renderEnemy(ctx);
        this.renderHealthBar(ctx);
        
        ctx.restore();
    }

    renderEnemy(ctx) {
        switch (this.type) {
            case 'basic':
                this.renderBasicEnemy(ctx);
                break;
            case 'fast':
                this.renderFastEnemy(ctx);
                break;
            case 'tank':
                this.renderTankEnemy(ctx);
                break;
            case 'boss':
                this.renderBossEnemy(ctx);
                break;
            default:
                this.renderBasicEnemy(ctx);
        }
    }

    renderBasicEnemy(ctx) {
        // Main body
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.arc(0, 0, this.radius, 0, Math.PI * 2);
        ctx.fill();
        
        // Details
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(0, -3, 3, 0, Math.PI * 2);
        ctx.fill();
        
        // Wings
        ctx.fillStyle = this.color;
        ctx.fillRect(-this.radius - 3, -2, 6, 4);
        ctx.fillRect(this.radius - 3, -2, 6, 4);
    }

    renderFastEnemy(ctx) {
        // Sleek design
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.moveTo(0, -this.radius);
        ctx.lineTo(-this.radius * 0.7, this.radius);
        ctx.lineTo(this.radius * 0.7, this.radius);
        ctx.closePath();
        ctx.fill();
        
        // Engine trail
        ctx.fillStyle = '#ffeb3b';
        ctx.beginPath();
        ctx.arc(0, this.radius + 3, 2, 0, Math.PI * 2);
        ctx.fill();
    }

    renderTankEnemy(ctx) {
        // Heavy design
        ctx.fillStyle = this.color;
        ctx.fillRect(-this.radius, -this.radius, this.radius * 2, this.radius * 2);
        
        // Armor plates
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(-this.radius + 2, -this.radius + 2, 4, this.radius * 2 - 4);
        ctx.fillRect(this.radius - 6, -this.radius + 2, 4, this.radius * 2 - 4);
        
        // Center core
        ctx.fillStyle = '#ff4444';
        ctx.beginPath();
        ctx.arc(0, 0, 4, 0, Math.PI * 2);
        ctx.fill();
    }

    renderBossEnemy(ctx) {
        // Large imposing design
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.arc(0, 0, this.radius, 0, Math.PI * 2);
        ctx.fill();
        
        // Multiple cores
        const cores = 6;
        for (let i = 0; i < cores; i++) {
            const angle = (i / cores) * Math.PI * 2;
            const x = Math.cos(angle) * (this.radius * 0.7);
            const y = Math.sin(angle) * (this.radius * 0.7);
            
            ctx.fillStyle = '#ff4444';
            ctx.beginPath();
            ctx.arc(x, y, 3, 0, Math.PI * 2);
            ctx.fill();
        }
        
        // Center weapon
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(0, 0, 6, 0, Math.PI * 2);
        ctx.fill();
    }

    renderHealthBar(ctx) {
        if (this.health >= this.maxHealth) return;
        
        const barWidth = this.radius * 2;
        const barHeight = 4;
        const y = -this.radius - 10;
        
        // Background
        ctx.fillStyle = '#333333';
        ctx.fillRect(-barWidth / 2, y, barWidth, barHeight);
        
        // Health
        const healthPercent = this.health / this.maxHealth;
        ctx.fillStyle = healthPercent > 0.5 ? '#4caf50' : healthPercent > 0.25 ? '#ff9800' : '#f44336';
        ctx.fillRect(-barWidth / 2, y, barWidth * healthPercent, barHeight);
        
        // Border
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1;
        ctx.strokeRect(-barWidth / 2, y, barWidth, barHeight);
    }
}
