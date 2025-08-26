export class PowerUp {
    constructor(x, y, type, app) {
        this.x = x;
        this.y = y;
        this.type = type;
        this.app = app;
        
        this.radius = 10;
        this.speed = 1;
        
        // Visual properties
        this.angle = 0;
        this.pulseScale = 1;
        this.glowIntensity = 0;
        this.particles = [];
        
        // Physics
        this.vy = this.speed;
        this.vx = (Math.random() - 0.5) * 1;
        
        // Type-specific properties
        this.setupTypeProperties();
        
        // Create initial particles
        this.createParticles();
    }

    setupTypeProperties() {
        const typeData = {
            rapid_fire: {
                color: '#ff5722',
                icon: '⚡',
                name: 'Rapid Fire'
            },
            shield: {
                color: '#00bcd4',
                icon: '🛡️',
                name: 'Shield'
            },
            double_damage: {
                color: '#f44336',
                icon: '💥',
                name: 'Double Damage'
            },
            spread_shot: {
                color: '#9c27b0',
                icon: '🔥',
                name: 'Spread Shot'
            }
        };

        const data = typeData[this.type] || typeData.rapid_fire;
        this.color = data.color;
        this.icon = data.icon;
        this.name = data.name;
    }

    update() {
        // Physics
        this.x += this.vx;
        this.y += this.vy;
        
        // Visual updates
        this.angle += 0.05;
        this.pulseScale = 1 + Math.sin(this.angle * 3) * 0.15;
        this.glowIntensity = 0.5 + Math.sin(this.angle * 4) * 0.3;
        
        // Update particles
        this.updateParticles();
        
        // Create new particles
        if (Math.random() < 0.3) {
            this.createParticles();
        }
    }

    createParticles() {
        const count = 2;
        for (let i = 0; i < count; i++) {
            const angle = Math.random() * Math.PI * 2;
            const distance = this.radius + Math.random() * 10;
            
            this.particles.push({
                x: this.x + Math.cos(angle) * distance,
                y: this.y + Math.sin(angle) * distance,
                vx: Math.cos(angle) * 0.5,
                vy: Math.sin(angle) * 0.5 - 1,
                life: 30 + Math.random() * 30,
                maxLife: 60,
                size: 1 + Math.random() * 2,
                color: this.color
            });
        }
    }

    updateParticles() {
        this.particles.forEach((particle, index) => {
            particle.x += particle.vx;
            particle.y += particle.vy;
            particle.vx *= 0.98;
            particle.vy *= 0.98;
            particle.life--;
            
            if (particle.life <= 0) {
                this.particles.splice(index, 1);
            }
        });
    }

    render(ctx) {
        this.renderParticles(ctx);
        this.renderPowerUp(ctx);
    }

    renderParticles(ctx) {
        ctx.save();
        this.particles.forEach(particle => {
            ctx.globalAlpha = particle.life / particle.maxLife;
            ctx.fillStyle = particle.color;
            ctx.beginPath();
            ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
            ctx.fill();
        });
        ctx.restore();
    }

    renderPowerUp(ctx) {
        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.scale(this.pulseScale, this.pulseScale);
        ctx.rotate(this.angle);
        
        // Glow effect
        ctx.shadowColor = this.color;
        ctx.shadowBlur = 10 + this.glowIntensity * 10;
        
        // Outer ring
        ctx.strokeStyle = this.color;
        ctx.lineWidth = 3;
        ctx.globalAlpha = 0.7;
        ctx.beginPath();
        ctx.arc(0, 0, this.radius + 3, 0, Math.PI * 2);
        ctx.stroke();
        
        // Main body
        ctx.globalAlpha = 0.8;
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.arc(0, 0, this.radius, 0, Math.PI * 2);
        ctx.fill();
        
        // Inner core
        ctx.globalAlpha = 1;
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(0, 0, this.radius * 0.6, 0, Math.PI * 2);
        ctx.fill();
        
        // Icon (simplified geometric shapes since emoji might not render well)
        ctx.fillStyle = this.color;
        this.renderIcon(ctx);
        
        ctx.restore();
    }

    renderIcon(ctx) {
        const size = this.radius * 0.4;
        
        switch (this.type) {
            case 'rapid_fire':
                // Lightning bolt
                ctx.beginPath();
                ctx.moveTo(-size * 0.3, -size);
                ctx.lineTo(size * 0.3, -size * 0.2);
                ctx.lineTo(-size * 0.1, -size * 0.2);
                ctx.lineTo(size * 0.3, size);
                ctx.lineTo(-size * 0.3, size * 0.2);
                ctx.lineTo(size * 0.1, size * 0.2);
                ctx.closePath();
                ctx.fill();
                break;
                
            case 'shield':
                // Shield shape
                ctx.beginPath();
                ctx.moveTo(0, -size);
                ctx.quadraticCurveTo(size, -size * 0.5, size, 0);
                ctx.quadraticCurveTo(size, size * 0.7, 0, size);
                ctx.quadraticCurveTo(-size, size * 0.7, -size, 0);
                ctx.quadraticCurveTo(-size, -size * 0.5, 0, -size);
                ctx.fill();
                break;
                
            case 'double_damage':
                // Star/explosion shape
                const spikes = 6;
                ctx.beginPath();
                for (let i = 0; i < spikes * 2; i++) {
                    const angle = (i * Math.PI) / spikes;
                    const radius = i % 2 === 0 ? size : size * 0.5;
                    const x = Math.cos(angle) * radius;
                    const y = Math.sin(angle) * radius;
                    
                    if (i === 0) {
                        ctx.moveTo(x, y);
                    } else {
                        ctx.lineTo(x, y);
                    }
                }
                ctx.closePath();
                ctx.fill();
                break;
                
            case 'spread_shot':
                // Three arrows/lines
                for (let i = -1; i <= 1; i++) {
                    ctx.save();
                    ctx.rotate(i * 0.3);
                    ctx.fillRect(-size * 0.1, -size, size * 0.2, size * 2);
                    ctx.restore();
                }
                break;
        }
    }
}
