export class Coin {
    constructor(x, y, type, app) {
        this.x = x;
        this.y = y;
        this.type = type; // 'coin' or 'gem'
        this.app = app;
        
        this.radius = type === 'gem' ? 8 : 6;
        this.speed = 1.5;
        this.value = type === 'gem' ? 1 : 10;
        
        // Visual properties
        this.color = type === 'gem' ? '#9c27b0' : '#ffeb3b';
        this.angle = 0;
        this.pulseScale = 1;
        this.sparkles = [];
        
        // Physics
        this.vy = this.speed;
        this.vx = (Math.random() - 0.5) * 2;
        this.gravity = 0.02;
        this.maxFallSpeed = 3;
        
        // Create initial sparkles
        this.createSparkles();
    }

    update() {
        // Physics
        this.x += this.vx;
        this.y += this.vy;
        
        // Apply gravity
        this.vy = Math.min(this.vy + this.gravity, this.maxFallSpeed);
        
        // Air resistance
        this.vx *= 0.99;
        
        // Visual updates
        this.angle += 0.1;
        this.pulseScale = 1 + Math.sin(this.angle * 2) * 0.1;
        
        // Update sparkles
        this.updateSparkles();
        
        // Occasionally create new sparkles
        if (Math.random() < 0.1) {
            this.createSparkles();
        }
    }

    createSparkles() {
        const count = this.type === 'gem' ? 3 : 2;
        for (let i = 0; i < count; i++) {
            this.sparkles.push({
                x: this.x + (Math.random() - 0.5) * this.radius * 2,
                y: this.y + (Math.random() - 0.5) * this.radius * 2,
                vx: (Math.random() - 0.5) * 2,
                vy: (Math.random() - 0.5) * 2,
                life: 20 + Math.random() * 20,
                maxLife: 40,
                size: 1 + Math.random() * 2
            });
        }
    }

    updateSparkles() {
        this.sparkles.forEach((sparkle, index) => {
            sparkle.x += sparkle.vx;
            sparkle.y += sparkle.vy;
            sparkle.vx *= 0.95;
            sparkle.vy *= 0.95;
            sparkle.life--;
            
            if (sparkle.life <= 0) {
                this.sparkles.splice(index, 1);
            }
        });
    }

    render(ctx) {
        this.renderSparkles(ctx);
        this.renderCoin(ctx);
    }

    renderSparkles(ctx) {
        ctx.save();
        this.sparkles.forEach(sparkle => {
            ctx.globalAlpha = sparkle.life / sparkle.maxLife;
            ctx.fillStyle = '#ffffff';
            ctx.beginPath();
            ctx.arc(sparkle.x, sparkle.y, sparkle.size, 0, Math.PI * 2);
            ctx.fill();
        });
        ctx.restore();
    }

    renderCoin(ctx) {
        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.scale(this.pulseScale, this.pulseScale);
        ctx.rotate(this.angle);
        
        if (this.type === 'gem') {
            this.renderGem(ctx);
        } else {
            this.renderCoinShape(ctx);
        }
        
        ctx.restore();
    }

    renderCoinShape(ctx) {
        // Coin shadow
        ctx.save();
        ctx.translate(1, 1);
        ctx.globalAlpha = 0.3;
        ctx.fillStyle = '#000000';
        ctx.beginPath();
        ctx.arc(0, 0, this.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        
        // Main coin
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.arc(0, 0, this.radius, 0, Math.PI * 2);
        ctx.fill();
        
        // Inner circle
        ctx.fillStyle = '#fff59d';
        ctx.beginPath();
        ctx.arc(0, 0, this.radius * 0.7, 0, Math.PI * 2);
        ctx.fill();
        
        // Center symbol
        ctx.fillStyle = this.color;
        ctx.font = `${this.radius}px Arial`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('$', 0, 0);
        
        // Highlight
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(-2, -2, 2, 0, Math.PI * 2);
        ctx.fill();
    }

    renderGem(ctx) {
        // Gem shadow
        ctx.save();
        ctx.translate(1, 1);
        ctx.globalAlpha = 0.3;
        ctx.fillStyle = '#000000';
        this.drawGemShape(ctx);
        ctx.restore();
        
        // Main gem
        ctx.fillStyle = this.color;
        this.drawGemShape(ctx);
        
        // Inner facets
        ctx.fillStyle = '#ba68c8';
        ctx.beginPath();
        ctx.moveTo(0, -this.radius * 0.5);
        ctx.lineTo(-this.radius * 0.3, 0);
        ctx.lineTo(0, this.radius * 0.3);
        ctx.lineTo(this.radius * 0.3, 0);
        ctx.closePath();
        ctx.fill();
        
        // Highlight
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(-2, -3, 2, 0, Math.PI * 2);
        ctx.fill();
        
        // Sparkle effect
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(-this.radius, 0);
        ctx.lineTo(this.radius, 0);
        ctx.moveTo(0, -this.radius);
        ctx.lineTo(0, this.radius);
        ctx.stroke();
    }

    drawGemShape(ctx) {
        ctx.beginPath();
        ctx.moveTo(0, -this.radius);
        ctx.lineTo(-this.radius * 0.7, -this.radius * 0.3);
        ctx.lineTo(-this.radius * 0.7, this.radius * 0.3);
        ctx.lineTo(0, this.radius);
        ctx.lineTo(this.radius * 0.7, this.radius * 0.3);
        ctx.lineTo(this.radius * 0.7, -this.radius * 0.3);
        ctx.closePath();
        ctx.fill();
    }
}
