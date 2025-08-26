import { Bullet } from './Bullet.js';

export class Player {
    constructor(x, y, app) {
        this.x = x;
        this.y = y;
        this.app = app;
        
        this.radius = 15;
        this.speed = 5;
        this.health = 3;
        this.maxHealth = 3;
        
        this.shootCooldown = 0;
        this.shootDelay = 10; // Base shooting speed
        
        this.isInvincible = false;
        this.invincibilityTimer = 0;
        
        this.activePowerUp = null;
        this.powerUpTimer = 0;
        
        // Visual properties
        this.color = '#4fc3f7';
        this.trailParticles = [];
        
        // Apply upgrades
        this.applyUpgrades();
    }

    applyUpgrades() {
        const upgradeManager = this.app.upgradeManager;
        if (!upgradeManager) return;
        
        // Apply speed upgrade
        const speedLevel = upgradeManager.getUpgradeLevel('speed');
        this.speed = 5 + speedLevel * 0.5;
        
        // Apply damage upgrade - affects bullet damage
        this.damageMultiplier = 1 + upgradeManager.getUpgradeLevel('damage') * 0.2;
        
        // Apply fire rate upgrade
        const fireRateLevel = upgradeManager.getUpgradeLevel('fire_rate');
        this.shootDelay = Math.max(3, 10 - fireRateLevel);
    }

    update() {
        // Update cooldowns
        if (this.shootCooldown > 0) {
            this.shootCooldown--;
        }
        
        if (this.isInvincible) {
            this.invincibilityTimer--;
            if (this.invincibilityTimer <= 0) {
                this.isInvincible = false;
            }
        }
        
        // Update trail particles
        this.updateTrail();
        
        // Create engine trail
        this.createTrailParticle();
    }

    shoot() {
        if (this.shootCooldown > 0) return;
        
        const damage = this.damageMultiplier || 1;
        
        if (this.activePowerUp === 'rapid_fire') {
            // Rapid fire mode
            this.shootCooldown = Math.max(1, this.shootDelay / 3);
            const bullet = new Bullet(this.x, this.y - 20, 0, -8, 'player', damage, this.app);
            this.app.game.addBullet(bullet);
        } else if (this.activePowerUp === 'spread_shot') {
            // Spread shot mode
            this.shootCooldown = this.shootDelay;
            for (let i = -2; i <= 2; i++) {
                const angle = i * 0.3;
                const vx = Math.sin(angle) * 8;
                const vy = -Math.cos(angle) * 8;
                const bullet = new Bullet(this.x, this.y - 20, vx, vy, 'player', damage, this.app);
                this.app.game.addBullet(bullet);
            }
        } else {
            // Normal shooting
            this.shootCooldown = this.shootDelay;
            const bullet = new Bullet(this.x, this.y - 20, 0, -8, 'player', damage, this.app);
            this.app.game.addBullet(bullet);
        }
        
        this.app.soundManager.play('shoot');
    }

    takeDamage(amount = 1) {
        if (this.isInvincible) return false;
        
        this.health -= amount;
        this.makeInvincible();
        return true;
    }

    makeInvincible() {
        this.isInvincible = true;
        this.invincibilityTimer = 120; // 2 seconds at 60 FPS
    }

    activatePowerUp(type) {
        this.activePowerUp = type;
        
        switch (type) {
            case 'shield':
                this.makeInvincible();
                this.invincibilityTimer = 600; // 10 seconds
                break;
            case 'double_damage':
                this.damageMultiplier = (this.damageMultiplier || 1) * 2;
                break;
            case 'rapid_fire':
                // Handled in shoot method
                break;
            case 'spread_shot':
                // Handled in shoot method
                break;
        }
    }

    deactivatePowerUp() {
        switch (this.activePowerUp) {
            case 'double_damage':
                this.damageMultiplier = (this.damageMultiplier || 2) / 2;
                break;
            case 'shield':
                if (this.invincibilityTimer > 120) {
                    this.invincibilityTimer = 0;
                    this.isInvincible = false;
                }
                break;
        }
        
        this.activePowerUp = null;
    }

    createTrailParticle() {
        // Create engine trail particles
        this.trailParticles.push({
            x: this.x + (Math.random() - 0.5) * 10,
            y: this.y + 15,
            vx: (Math.random() - 0.5) * 2,
            vy: 2 + Math.random() * 2,
            life: 20,
            maxLife: 20,
            color: this.activePowerUp ? '#ff9800' : '#03a9f4'
        });
    }

    updateTrail() {
        this.trailParticles.forEach((particle, index) => {
            particle.x += particle.vx;
            particle.y += particle.vy;
            particle.life--;
            
            if (particle.life <= 0) {
                this.trailParticles.splice(index, 1);
            }
        });
        
        // Limit trail particles for performance
        if (this.trailParticles.length > 50) {
            this.trailParticles.splice(0, this.trailParticles.length - 50);
        }
    }

    render(ctx) {
        // Render trail particles
        this.renderTrail(ctx);
        
        // Render ship with invincibility flicker
        ctx.save();
        
        if (this.isInvincible && Math.floor(this.invincibilityTimer / 5) % 2) {
            ctx.globalAlpha = 0.5;
        }
        
        this.renderShip(ctx);
        
        // Render shield effect
        if (this.activePowerUp === 'shield') {
            this.renderShield(ctx);
        }
        
        ctx.restore();
    }

    renderTrail(ctx) {
        ctx.save();
        this.trailParticles.forEach(particle => {
            ctx.globalAlpha = particle.life / particle.maxLife;
            ctx.fillStyle = particle.color;
            ctx.beginPath();
            ctx.arc(particle.x, particle.y, 2, 0, Math.PI * 2);
            ctx.fill();
        });
        ctx.restore();
    }

    renderShip(ctx) {
        ctx.save();
        ctx.translate(this.x, this.y);
        
        // Ship body
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.moveTo(0, -15);
        ctx.lineTo(-10, 10);
        ctx.lineTo(-5, 15);
        ctx.lineTo(5, 15);
        ctx.lineTo(10, 10);
        ctx.closePath();
        ctx.fill();
        
        // Ship details
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.moveTo(0, -10);
        ctx.lineTo(-5, 5);
        ctx.lineTo(5, 5);
        ctx.closePath();
        ctx.fill();
        
        // Power-up visual effects
        if (this.activePowerUp === 'rapid_fire') {
            ctx.strokeStyle = '#ff5722';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(0, 0, this.radius + 5, 0, Math.PI * 2);
            ctx.stroke();
        } else if (this.activePowerUp === 'double_damage') {
            ctx.strokeStyle = '#f44336';
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.arc(0, 0, this.radius + 3, 0, Math.PI * 2);
            ctx.stroke();
        }
        
        ctx.restore();
    }

    renderShield(ctx) {
        ctx.save();
        ctx.strokeStyle = '#00bcd4';
        ctx.lineWidth = 3;
        ctx.globalAlpha = 0.6;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius + 8, 0, Math.PI * 2);
        ctx.stroke();
        
        // Animated shield effect
        const time = Date.now() * 0.01;
        ctx.globalAlpha = 0.3 + Math.sin(time) * 0.2;
        ctx.fillStyle = '#00bcd4';
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius + 8, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }
}
