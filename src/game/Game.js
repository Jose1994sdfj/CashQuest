import { Player } from './Player.js';
import { Enemy } from './Enemy.js';
import { Bullet } from './Bullet.js';
import { Coin } from './Coin.js';
import { PowerUp } from './PowerUp.js';

export class Game {
    constructor(canvas, ctx, app) {
        this.canvas = canvas;
        this.ctx = ctx;
        this.app = app;
        
        this.isPlaying = false;
        this.isPaused = false;
        this.gameLoop = null;
        
        this.player = null;
        this.enemies = [];
        this.bullets = [];
        this.coins = [];
        this.powerUps = [];
        this.particles = [];
        
        this.score = 0;
        this.lives = 3;
        this.wave = 1;
        this.enemiesKilled = 0;
        this.coinsCollected = 0;
        this.gemsCollected = 0;
        
        this.spawnTimer = 0;
        this.waveTimer = 0;
        this.powerUpTimer = 0;
        
        this.keys = {};
        this.touchControls = { active: false, x: 0, y: 0 };
        
        this.background = this.createBackground();
        this.stars = this.createStars();
    }

    start() {
        this.reset();
        this.isPlaying = true;
        this.isPaused = false;
        
        this.player = new Player(this.canvas.width / 2, this.canvas.height - 60, this.app);
        
        this.gameLoop = requestAnimationFrame(() => this.update());
        this.app.onGameStart();
    }

    pause() {
        this.isPaused = true;
        this.app.ui.showPauseMenu();
    }

    resume() {
        this.isPaused = false;
        this.app.ui.hidePauseMenu();
        this.gameLoop = requestAnimationFrame(() => this.update());
    }

    stop() {
        this.isPlaying = false;
        this.isPaused = false;
        if (this.gameLoop) {
            cancelAnimationFrame(this.gameLoop);
        }
    }

    reset() {
        this.enemies = [];
        this.bullets = [];
        this.coins = [];
        this.powerUps = [];
        this.particles = [];
        
        this.score = 0;
        this.lives = 3;
        this.wave = 1;
        this.enemiesKilled = 0;
        this.coinsCollected = 0;
        this.gemsCollected = 0;
        
        this.spawnTimer = 0;
        this.waveTimer = 0;
        this.powerUpTimer = 0;
        
        this.app.ui.updateHUD(this.lives, this.score);
        this.app.ui.updateWaveIndicator(this.wave);
    }

    update() {
        if (!this.isPlaying || this.isPaused) return;

        this.updateGameLogic();
        this.render();
        
        this.gameLoop = requestAnimationFrame(() => this.update());
    }

    updateGameLogic() {
        // Update player
        if (this.player) {
            this.updatePlayerMovement();
            this.player.update();
        }

        // Spawn enemies
        this.spawnTimer++;
        const spawnRate = Math.max(30, 90 - this.wave * 5);
        if (this.spawnTimer >= spawnRate) {
            this.spawnEnemy();
            this.spawnTimer = 0;
        }

        // Update enemies
        this.enemies.forEach((enemy, index) => {
            enemy.update();
            if (enemy.y > this.canvas.height + 50) {
                this.enemies.splice(index, 1);
            }
        });

        // Update bullets
        this.bullets.forEach((bullet, index) => {
            bullet.update();
            if (bullet.y < -50 || bullet.y > this.canvas.height + 50) {
                this.bullets.splice(index, 1);
            }
        });

        // Update coins
        this.coins.forEach((coin, index) => {
            coin.update();
            if (coin.y > this.canvas.height + 50) {
                this.coins.splice(index, 1);
            }
        });

        // Update power-ups
        this.powerUps.forEach((powerUp, index) => {
            powerUp.update();
            if (powerUp.y > this.canvas.height + 50) {
                this.powerUps.splice(index, 1);
            }
        });

        // Update particles
        this.particles.forEach((particle, index) => {
            particle.update();
            if (particle.life <= 0) {
                this.particles.splice(index, 1);
            }
        });

        // Check collisions
        this.checkCollisions();

        // Update power-up timer
        if (this.player && this.player.activePowerUp) {
            this.powerUpTimer--;
            if (this.powerUpTimer <= 0) {
                this.player.deactivatePowerUp();
                this.app.ui.hidePowerUpIndicator();
            } else {
                this.app.ui.updatePowerUpTimer(Math.ceil(this.powerUpTimer / 60));
            }
        }

        // Check wave progression
        this.checkWaveProgression();

        // Update background
        this.updateBackground();
    }

    updatePlayerMovement() {
        if (!this.player) return;

        const speed = this.player.speed;
        
        // Keyboard controls
        if (this.keys['ArrowLeft'] || this.keys['KeyA']) {
            this.player.x -= speed;
        }
        if (this.keys['ArrowRight'] || this.keys['KeyD']) {
            this.player.x += speed;
        }
        if (this.keys['ArrowUp'] || this.keys['KeyW']) {
            this.player.y -= speed;
        }
        if (this.keys['ArrowDown'] || this.keys['KeyS']) {
            this.player.y += speed;
        }
        if (this.keys['Space']) {
            this.player.shoot();
        }

        // Touch controls
        if (this.touchControls.active) {
            const targetX = this.touchControls.x;
            const targetY = this.touchControls.y;
            
            const dx = targetX - this.player.x;
            const dy = targetY - this.player.y;
            const distance = Math.sqrt(dx * dx + dy * dy);
            
            if (distance > 5) {
                this.player.x += (dx / distance) * speed;
                this.player.y += (dy / distance) * speed;
            }
            
            // Auto-shoot when moving
            this.player.shoot();
        }

        // Keep player in bounds
        this.player.x = Math.max(this.player.radius, Math.min(this.canvas.width - this.player.radius, this.player.x));
        this.player.y = Math.max(this.player.radius, Math.min(this.canvas.height - this.player.radius, this.player.y));
    }

    spawnEnemy() {
        const types = ['basic', 'fast', 'tank'];
        const weights = [70, 20, 10];
        
        // Adjust weights based on wave
        if (this.wave > 3) weights[1] += 10; // More fast enemies
        if (this.wave > 5) weights[2] += 15; // More tank enemies
        
        const type = this.getWeightedRandomType(types, weights);
        const x = Math.random() * (this.canvas.width - 60) + 30;
        
        const enemy = new Enemy(x, -30, type, this.wave, this.app);
        this.enemies.push(enemy);
    }

    getWeightedRandomType(types, weights) {
        const totalWeight = weights.reduce((sum, weight) => sum + weight, 0);
        let random = Math.random() * totalWeight;
        
        for (let i = 0; i < types.length; i++) {
            if (random < weights[i]) {
                return types[i];
            }
            random -= weights[i];
        }
        
        return types[0];
    }

    checkCollisions() {
        // Player bullets vs enemies
        this.bullets.forEach((bullet, bulletIndex) => {
            if (bullet.owner !== 'player') return;
            
            this.enemies.forEach((enemy, enemyIndex) => {
                if (this.isColliding(bullet, enemy)) {
                    // Damage enemy
                    enemy.takeDamage(bullet.damage);
                    this.bullets.splice(bulletIndex, 1);
                    
                    this.createParticles(enemy.x, enemy.y, '#ff6b6b', 5);
                    
                    if (enemy.health <= 0) {
                        this.destroyEnemy(enemy, enemyIndex);
                    }
                }
            });
        });

        // Enemy bullets vs player
        this.bullets.forEach((bullet, bulletIndex) => {
            if (bullet.owner !== 'enemy') return;
            
            if (this.player && this.isColliding(bullet, this.player)) {
                this.bullets.splice(bulletIndex, 1);
                this.playerHit();
            }
        });

        // Player vs enemies
        if (this.player) {
            this.enemies.forEach((enemy, enemyIndex) => {
                if (this.isColliding(this.player, enemy)) {
                    this.destroyEnemy(enemy, enemyIndex);
                    this.playerHit();
                }
            });
        }

        // Player vs coins
        if (this.player) {
            this.coins.forEach((coin, coinIndex) => {
                if (this.isColliding(this.player, coin)) {
                    this.coins.splice(coinIndex, 1);
                    this.collectCoin(coin);
                }
            });
        }

        // Player vs power-ups
        if (this.player) {
            this.powerUps.forEach((powerUp, powerUpIndex) => {
                if (this.isColliding(this.player, powerUp)) {
                    this.powerUps.splice(powerUpIndex, 1);
                    this.collectPowerUp(powerUp);
                }
            });
        }
    }

    isColliding(obj1, obj2) {
        const dx = obj1.x - obj2.x;
        const dy = obj1.y - obj2.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        return distance < (obj1.radius + obj2.radius);
    }

    destroyEnemy(enemy, index) {
        this.enemies.splice(index, 1);
        this.enemiesKilled++;
        this.score += enemy.scoreValue;
        
        this.createParticles(enemy.x, enemy.y, '#ffeb3b', 10);
        this.app.onEnemyDestroyed();
        
        // Drop loot
        this.dropLoot(enemy.x, enemy.y);
        
        this.app.ui.updateHUD(this.lives, this.score);
    }

    dropLoot(x, y) {
        const config = this.app.config?.game || {};
        const coinDropRate = config.coinDropRate || 0.3;
        const gemDropRate = config.gemDropRate || 0.05;
        const powerUpDropRate = 0.02;
        
        // Drop coins
        if (Math.random() < coinDropRate) {
            const coin = new Coin(x, y, 'coin', this.app);
            this.coins.push(coin);
        }
        
        // Drop gems (premium currency)
        if (Math.random() < gemDropRate) {
            const gem = new Coin(x, y, 'gem', this.app);
            this.coins.push(gem);
        }
        
        // Drop power-ups
        if (Math.random() < powerUpDropRate) {
            const types = ['rapid_fire', 'shield', 'double_damage'];
            const type = types[Math.floor(Math.random() * types.length)];
            const powerUp = new PowerUp(x, y, type, this.app);
            this.powerUps.push(powerUp);
        }
    }

    collectCoin(coin) {
        if (coin.type === 'coin') {
            this.coinsCollected++;
            this.app.onCoinCollected();
        } else if (coin.type === 'gem') {
            this.gemsCollected++;
            this.app.onGemCollected();
        }
        
        this.createParticles(coin.x, coin.y, coin.color, 8);
        this.app.ui.updateCurrency();
    }

    collectPowerUp(powerUp) {
        this.player.activatePowerUp(powerUp.type);
        this.powerUpTimer = 600; // 10 seconds at 60 FPS
        this.app.onPowerUpCollected(powerUp.type);
        this.createParticles(powerUp.x, powerUp.y, '#9c27b0', 12);
    }

    playerHit() {
        if (this.player && this.player.isInvincible) return;
        
        this.lives--;
        this.app.onPlayerHit();
        this.createParticles(this.player.x, this.player.y, '#ff4444', 15);
        
        if (this.player) {
            this.player.makeInvincible();
        }
        
        this.app.ui.updateHUD(this.lives, this.score);
        
        if (this.lives <= 0) {
            this.gameOver();
        }
    }

    checkWaveProgression() {
        const enemiesNeeded = this.wave * 10;
        if (this.enemiesKilled >= enemiesNeeded && this.enemies.length === 0) {
            this.wave++;
            this.app.onWaveComplete(this.wave - 1);
            
            // Bonus points for completing wave
            this.score += this.wave * 100;
            this.app.ui.updateHUD(this.lives, this.score);
        }
    }

    gameOver() {
        this.stop();
        this.app.onGameEnd(this.score, this.coinsCollected, this.gemsCollected);
    }

    createParticles(x, y, color, count) {
        for (let i = 0; i < count; i++) {
            this.particles.push({
                x: x + (Math.random() - 0.5) * 20,
                y: y + (Math.random() - 0.5) * 20,
                vx: (Math.random() - 0.5) * 8,
                vy: (Math.random() - 0.5) * 8,
                color: color,
                life: 30 + Math.random() * 30,
                maxLife: 60,
                update() {
                    this.x += this.vx;
                    this.y += this.vy;
                    this.vx *= 0.98;
                    this.vy *= 0.98;
                    this.life--;
                }
            });
        }
    }

    createBackground() {
        // Create a gradient background
        const gradient = this.ctx.createLinearGradient(0, 0, 0, this.canvas.height);
        gradient.addColorStop(0, '#0a0a0f');
        gradient.addColorStop(0.5, '#1a1a2e');
        gradient.addColorStop(1, '#16213e');
        return gradient;
    }

    createStars() {
        const stars = [];
        for (let i = 0; i < 100; i++) {
            stars.push({
                x: Math.random() * this.canvas.width,
                y: Math.random() * this.canvas.height,
                size: Math.random() * 2,
                speed: 0.5 + Math.random() * 1.5,
                opacity: 0.3 + Math.random() * 0.7
            });
        }
        return stars;
    }

    updateBackground() {
        this.stars.forEach(star => {
            star.y += star.speed;
            if (star.y > this.canvas.height) {
                star.y = -5;
                star.x = Math.random() * this.canvas.width;
            }
        });
    }

    render() {
        // Clear canvas
        this.ctx.fillStyle = this.background;
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        // Draw stars
        this.renderStars();
        
        // Draw game objects
        this.particles.forEach(particle => this.renderParticle(particle));
        this.coins.forEach(coin => coin.render(this.ctx));
        this.powerUps.forEach(powerUp => powerUp.render(this.ctx));
        this.enemies.forEach(enemy => enemy.render(this.ctx));
        this.bullets.forEach(bullet => bullet.render(this.ctx));
        
        if (this.player) {
            this.player.render(this.ctx);
        }
    }

    renderStars() {
        this.ctx.save();
        this.stars.forEach(star => {
            this.ctx.globalAlpha = star.opacity;
            this.ctx.fillStyle = '#ffffff';
            this.ctx.beginPath();
            this.ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2);
            this.ctx.fill();
        });
        this.ctx.restore();
    }

    renderParticle(particle) {
        this.ctx.save();
        this.ctx.globalAlpha = particle.life / particle.maxLife;
        this.ctx.fillStyle = particle.color;
        this.ctx.beginPath();
        this.ctx.arc(particle.x, particle.y, 2, 0, Math.PI * 2);
        this.ctx.fill();
        this.ctx.restore();
    }

    // Event handlers
    handleKeyDown(e) {
        this.keys[e.code] = true;
        e.preventDefault();
    }

    handleKeyUp(e) {
        this.keys[e.code] = false;
        e.preventDefault();
    }

    handleTouchStart(e) {
        const rect = this.canvas.getBoundingClientRect();
        const scaleX = this.canvas.width / rect.width;
        const scaleY = this.canvas.height / rect.height;
        
        this.touchControls.active = true;
        this.touchControls.x = (e.touches[0].clientX - rect.left) * scaleX;
        this.touchControls.y = (e.touches[0].clientY - rect.top) * scaleY;
    }

    handleTouchMove(e) {
        if (!this.touchControls.active) return;
        
        const rect = this.canvas.getBoundingClientRect();
        const scaleX = this.canvas.width / rect.width;
        const scaleY = this.canvas.height / rect.height;
        
        this.touchControls.x = (e.touches[0].clientX - rect.left) * scaleX;
        this.touchControls.y = (e.touches[0].clientY - rect.top) * scaleY;
    }

    handleTouchEnd(e) {
        this.touchControls.active = false;
    }

    // Public methods for adding bullets
    addBullet(bullet) {
        this.bullets.push(bullet);
    }
}
