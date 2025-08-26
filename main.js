import { Game } from './src/game/Game.js';
import { GameStateManager } from './src/managers/GameStateManager.js';
import { CurrencyManager } from './src/managers/CurrencyManager.js';
import { UpgradeManager } from './src/managers/UpgradeManager.js';
import { SoundManager } from './src/managers/SoundManager.js';
import { UI } from './src/ui/UI.js';
import { Shop } from './src/ui/Shop.js';
import { Analytics } from './src/utils/Analytics.js';
import { AdManager } from './src/utils/AdManager.js';

class GameApp {
    constructor() {
        this.canvas = document.getElementById('gameCanvas');
        this.ctx = this.canvas.getContext('2d');
        
        // Initialize managers
        this.gameStateManager = new GameStateManager();
        this.currencyManager = new CurrencyManager();
        this.upgradeManager = new UpgradeManager();
        this.soundManager = new SoundManager();
        this.analytics = new Analytics();
        this.adManager = new AdManager();
        
        // Initialize UI components
        this.ui = new UI(this);
        this.shop = new Shop(this);
        
        // Initialize game
        this.game = new Game(this.canvas, this.ctx, this);
        
        this.init();
    }

    async init() {
        try {
            // Show loading screen
            this.showLoadingScreen();
            
            // Load game data
            await this.loadGameData();
            
            // Initialize managers
            await this.gameStateManager.init();
            await this.currencyManager.init();
            await this.upgradeManager.init();
            await this.soundManager.init();
            
            // Initialize UI
            this.ui.init();
            this.shop.init();
            
            // Setup event listeners
            this.setupEventListeners();
            
            // Setup canvas resize
            this.setupCanvasResize();
            
            // Hide loading screen
            this.hideLoadingScreen();
            
            // Track app start
            this.analytics.trackEvent('app_start');
            
            console.log('Game initialized successfully');
        } catch (error) {
            console.error('Failed to initialize game:', error);
            this.showError('Failed to load game. Please refresh the page.');
        }
    }

    async loadGameData() {
        try {
            const [configResponse, upgradesResponse] = await Promise.all([
                fetch('./data/config.json'),
                fetch('./data/upgrades.json')
            ]);

            if (!configResponse.ok || !upgradesResponse.ok) {
                throw new Error('Failed to load game data');
            }

            this.config = await configResponse.json();
            this.upgradesData = await upgradesResponse.json();
        } catch (error) {
            console.error('Error loading game data:', error);
            // Use fallback data
            this.config = this.getFallbackConfig();
            this.upgradesData = this.getFallbackUpgrades();
        }
    }

    getFallbackConfig() {
        return {
            game: {
                playerSpeed: 5,
                bulletSpeed: 8,
                enemySpeed: 2,
                spawnRate: 60,
                coinDropRate: 0.3,
                gemDropRate: 0.05
            },
            monetization: {
                adCooldown: 300000, // 5 minutes
                premiumPrice: 4.99,
                coinPackages: [
                    { coins: 100, price: 0.99 },
                    { coins: 500, price: 3.99 },
                    { coins: 1000, price: 6.99 }
                ]
            }
        };
    }

    getFallbackUpgrades() {
        return {
            upgrades: [
                {
                    id: 'damage',
                    name: 'Weapon Damage',
                    description: 'Increase weapon damage',
                    maxLevel: 10,
                    baseCost: 50,
                    costMultiplier: 1.5
                },
                {
                    id: 'speed',
                    name: 'Movement Speed',
                    description: 'Increase ship speed',
                    maxLevel: 8,
                    baseCost: 75,
                    costMultiplier: 1.6
                }
            ]
        };
    }

    setupEventListeners() {
        // Game controls
        document.addEventListener('keydown', (e) => this.handleKeyDown(e));
        document.addEventListener('keyup', (e) => this.handleKeyUp(e));
        
        // Touch controls for mobile
        this.canvas.addEventListener('touchstart', (e) => this.handleTouchStart(e));
        this.canvas.addEventListener('touchmove', (e) => this.handleTouchMove(e));
        this.canvas.addEventListener('touchend', (e) => this.handleTouchEnd(e));
        
        // Prevent default touch behaviors
        document.addEventListener('touchstart', (e) => e.preventDefault(), { passive: false });
        document.addEventListener('touchmove', (e) => e.preventDefault(), { passive: false });
        
        // Window events
        window.addEventListener('blur', () => this.handleWindowBlur());
        window.addEventListener('focus', () => this.handleWindowFocus());
        window.addEventListener('beforeunload', () => this.handleBeforeUnload());
    }

    setupCanvasResize() {
        const resizeCanvas = () => {
            const container = document.getElementById('gameContainer');
            const containerRect = container.getBoundingClientRect();
            
            // Maintain aspect ratio
            const aspectRatio = 800 / 600;
            let width = containerRect.width;
            let height = width / aspectRatio;
            
            if (height > containerRect.height) {
                height = containerRect.height;
                width = height * aspectRatio;
            }
            
            this.canvas.style.width = width + 'px';
            this.canvas.style.height = height + 'px';
        };
        
        window.addEventListener('resize', resizeCanvas);
        resizeCanvas();
    }

    handleKeyDown(e) {
        if (this.game && this.game.isPlaying) {
            this.game.handleKeyDown(e);
        }
        
        // Global shortcuts
        if (e.code === 'Escape') {
            this.togglePause();
        }
    }

    handleKeyUp(e) {
        if (this.game && this.game.isPlaying) {
            this.game.handleKeyUp(e);
        }
    }

    handleTouchStart(e) {
        e.preventDefault();
        if (this.game && this.game.isPlaying) {
            this.game.handleTouchStart(e);
        }
    }

    handleTouchMove(e) {
        e.preventDefault();
        if (this.game && this.game.isPlaying) {
            this.game.handleTouchMove(e);
        }
    }

    handleTouchEnd(e) {
        e.preventDefault();
        if (this.game && this.game.isPlaying) {
            this.game.handleTouchEnd(e);
        }
    }

    handleWindowBlur() {
        if (this.game && this.game.isPlaying && !this.game.isPaused) {
            this.game.pause();
        }
    }

    handleWindowFocus() {
        // Resume game if it was auto-paused
    }

    handleBeforeUnload() {
        // Save game state
        this.gameStateManager.saveState();
        this.currencyManager.saveState();
        this.upgradeManager.saveState();
    }

    togglePause() {
        if (this.game && this.game.isPlaying) {
            if (this.game.isPaused) {
                this.game.resume();
            } else {
                this.game.pause();
            }
        }
    }

    showLoadingScreen() {
        document.getElementById('loadingScreen').style.display = 'flex';
    }

    hideLoadingScreen() {
        document.getElementById('loadingScreen').style.display = 'none';
    }

    showError(message) {
        const errorDiv = document.createElement('div');
        errorDiv.className = 'error-message';
        errorDiv.textContent = message;
        document.body.appendChild(errorDiv);
        
        setTimeout(() => {
            document.body.removeChild(errorDiv);
        }, 5000);
    }

    // Public API for game events
    onGameStart() {
        this.analytics.trackEvent('game_start');
        this.ui.showGameUI();
    }

    onGameEnd(score, coinsEarned, gemsEarned) {
        this.analytics.trackEvent('game_end', { score, coinsEarned, gemsEarned });
        this.ui.showGameOver(score, coinsEarned, gemsEarned);
        this.currencyManager.addCoins(coinsEarned);
        this.currencyManager.addGems(gemsEarned);
        this.gameStateManager.updateHighScore(score);
    }

    onCoinCollected() {
        this.soundManager.play('coin');
    }

    onGemCollected() {
        this.soundManager.play('gem');
    }

    onEnemyDestroyed() {
        this.soundManager.play('explosion');
    }

    onPlayerHit() {
        this.soundManager.play('playerHit');
    }

    onPowerUpCollected(type) {
        this.soundManager.play('powerup');
        this.ui.showPowerUpIndicator(type);
    }

    onWaveComplete(waveNumber) {
        this.analytics.trackEvent('wave_complete', { wave: waveNumber });
        this.ui.updateWaveIndicator(waveNumber + 1);
    }
}

// Initialize the game when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.gameApp = new GameApp();
});
