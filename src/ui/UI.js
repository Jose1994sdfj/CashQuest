export class UI {
    constructor(app) {
        this.app = app;
        this.currentMenu = 'start';
        this.notifications = [];
        this.powerUpIndicatorTimer = 0;
        
        // UI Elements
        this.elements = {
            // Menus
            startMenu: document.getElementById('startMenu'),
            gameOverMenu: document.getElementById('gameOverMenu'),
            shopMenu: document.getElementById('shopMenu'),
            upgradesMenu: document.getElementById('upgradesMenu'),
            pauseMenu: document.getElementById('pauseMenu'),
            
            // HUD
            topHUD: document.getElementById('topHUD'),
            gameUI: document.getElementById('gameUI'),
            lives: document.getElementById('lives'),
            score: document.getElementById('score'),
            coins: document.getElementById('coins'),
            gems: document.getElementById('gems'),
            waveNumber: document.getElementById('waveNumber'),
            powerUpIndicator: document.getElementById('powerUpIndicator'),
            powerUpTimer: document.getElementById('powerUpTimer'),
            
            // Game Over Stats
            finalScore: document.getElementById('finalScore'),
            coinsEarned: document.getElementById('coinsEarned'),
            gemsEarned: document.getElementById('gemsEarned'),
            
            // Notifications
            notifications: document.getElementById('notifications')
        };
        
        this.setupEventListeners();
    }

    init() {
        this.showMenu('start');
        this.updateCurrency();
        this.updateHUD(3, 0);
        
        // Show welcome back bonus if applicable
        this.checkWelcomeBonus();
    }

    setupEventListeners() {
        // Main menu buttons
        document.getElementById('playBtn').addEventListener('click', () => {
            this.app.soundManager.play('button');
            this.startGame();
        });

        document.getElementById('shopBtn').addEventListener('click', () => {
            this.app.soundManager.play('button');
            this.showShop();
        });

        document.getElementById('upgradesBtn').addEventListener('click', () => {
            this.app.soundManager.play('button');
            this.showUpgrades();
        });

        document.getElementById('leaderboardBtn').addEventListener('click', () => {
            this.app.soundManager.play('button');
            this.showLeaderboard();
        });

        document.getElementById('premiumBtn').addEventListener('click', () => {
            this.app.soundManager.play('button');
            this.showPremiumOffer();
        });

        // Game over buttons
        document.getElementById('playAgainBtn').addEventListener('click', () => {
            this.app.soundManager.play('button');
            this.startGame();
        });

        document.getElementById('watchAdBtn').addEventListener('click', () => {
            this.app.soundManager.play('button');
            this.watchAd();
        });

        document.getElementById('backToMenuBtn').addEventListener('click', () => {
            this.app.soundManager.play('button');
            this.showMenu('start');
        });

        // Pause menu buttons
        document.getElementById('resumeBtn').addEventListener('click', () => {
            this.app.soundManager.play('button');
            this.app.game.resume();
        });

        document.getElementById('restartBtn').addEventListener('click', () => {
            this.app.soundManager.play('button');
            this.app.game.stop();
            this.startGame();
        });

        document.getElementById('quitBtn').addEventListener('click', () => {
            this.app.soundManager.play('button');
            this.app.game.stop();
            this.showMenu('start');
        });

        // Game controls
        document.getElementById('pauseBtn').addEventListener('click', () => {
            this.app.soundManager.play('button');
            this.app.game.pause();
        });

        // Shop close buttons
        document.getElementById('closeShopBtn').addEventListener('click', () => {
            this.app.soundManager.play('button');
            this.hideShop();
        });

        document.getElementById('closeUpgradesBtn').addEventListener('click', () => {
            this.app.soundManager.play('button');
            this.hideUpgrades();
        });

        // Currency update listener
        window.addEventListener('currencyUpdate', () => {
            this.updateCurrency();
        });
    }

    showMenu(menuName) {
        // Hide all menus
        Object.values(this.elements).forEach(element => {
            if (element && element.classList && element.classList.contains('menu')) {
                element.classList.remove('active');
            }
        });

        // Hide game UI
        this.elements.gameUI.style.display = 'none';

        // Show specific menu
        const menu = document.getElementById(menuName + 'Menu');
        if (menu) {
            menu.classList.add('active');
            this.currentMenu = menuName;
        }

        // Track menu views
        this.app.analytics.trackEvent('menu_view', { menu: menuName });
    }

    startGame() {
        this.hideAllMenus();
        this.showGameUI();
        this.app.game.start();
        this.app.gameStateManager.incrementGamesPlayed();
    }

    showGameUI() {
        this.elements.gameUI.style.display = 'block';
        this.hidePowerUpIndicator();
    }

    hideGameUI() {
        this.elements.gameUI.style.display = 'none';
    }

    hideAllMenus() {
        Object.values(this.elements).forEach(element => {
            if (element && element.classList && element.classList.contains('menu')) {
                element.classList.remove('active');
            }
        });
    }

    showGameOver(score, coinsEarned, gemsEarned) {
        this.hideGameUI();
        
        // Update stats
        this.elements.finalScore.textContent = score.toLocaleString();
        this.elements.coinsEarned.textContent = coinsEarned.toLocaleString();
        this.elements.gemsEarned.textContent = gemsEarned.toLocaleString();
        
        // Check for new high score
        const isHighScore = this.app.gameStateManager.updateHighScore(score);
        if (isHighScore) {
            this.showNotification('NEW HIGH SCORE!', `${score.toLocaleString()} points!`, 'success');
        }
        
        // Check achievements
        const newAchievements = this.app.gameStateManager.checkAchievements({
            score: score,
            coinsCollected: coinsEarned,
            gemsCollected: gemsEarned,
            wave: this.app.game.wave
        });
        
        // Show achievement notifications
        newAchievements.forEach(achievement => {
            setTimeout(() => {
                this.showNotification('Achievement Unlocked!', achievement.name, 'achievement');
            }, 1000);
        });
        
        this.showMenu('gameOver');
    }

    showPauseMenu() {
        this.showMenu('pause');
    }

    hidePauseMenu() {
        this.hideAllMenus();
        this.showGameUI();
    }

    updateHUD(lives, score) {
        this.elements.lives.textContent = lives;
        this.elements.score.textContent = score.toLocaleString();
    }

    updateCurrency() {
        if (this.app.currencyManager) {
            this.elements.coins.textContent = this.app.currencyManager.coins.toLocaleString();
            this.elements.gems.textContent = this.app.currencyManager.gems.toLocaleString();
        }
    }

    updateWaveIndicator(wave) {
        this.elements.waveNumber.textContent = wave;
        
        // Show wave notification
        this.showNotification(`Wave ${wave}`, 'New enemies incoming!', 'info');
    }

    showPowerUpIndicator(type) {
        this.elements.powerUpIndicator.classList.remove('hidden');
        this.powerUpIndicatorTimer = 600; // 10 seconds
    }

    updatePowerUpTimer(seconds) {
        this.elements.powerUpTimer.textContent = seconds;
    }

    hidePowerUpIndicator() {
        this.elements.powerUpIndicator.classList.add('hidden');
        this.powerUpIndicatorTimer = 0;
    }

    showShop() {
        this.app.shop.show();
    }

    hideShop() {
        this.app.shop.hide();
    }

    showUpgrades() {
        this.showMenu('upgrades');
        this.renderUpgrades();
    }

    hideUpgrades() {
        this.showMenu('start');
    }

    renderUpgrades() {
        const upgradesContainer = document.getElementById('upgradeItems');
        upgradesContainer.innerHTML = '';
        
        const upgrades = this.app.upgradeManager.getAllUpgrades();
        const categories = [...new Set(upgrades.map(u => u.category))];
        
        categories.forEach(category => {
            const categoryDiv = document.createElement('div');
            categoryDiv.className = 'upgrade-category';
            
            const categoryTitle = document.createElement('h3');
            categoryTitle.textContent = category.charAt(0).toUpperCase() + category.slice(1);
            categoryDiv.appendChild(categoryTitle);
            
            const categoryUpgrades = upgrades.filter(u => u.category === category);
            
            categoryUpgrades.forEach(upgrade => {
                const upgradeElement = this.createUpgradeElement(upgrade);
                categoryDiv.appendChild(upgradeElement);
            });
            
            upgradesContainer.appendChild(categoryDiv);
        });
    }

    createUpgradeElement(upgrade) {
        const div = document.createElement('div');
        div.className = `upgrade-item ${upgrade.canUpgrade ? 'available' : 'unavailable'} ${upgrade.isMaxed ? 'maxed' : ''}`;
        
        div.innerHTML = `
            <div class="upgrade-icon">${upgrade.icon}</div>
            <div class="upgrade-info">
                <div class="upgrade-name">${upgrade.name}</div>
                <div class="upgrade-description">${upgrade.description}</div>
                <div class="upgrade-level">Level ${upgrade.level}/${upgrade.maxLevel}</div>
            </div>
            <div class="upgrade-cost">
                ${upgrade.isMaxed ? 'MAX' : `${upgrade.cost} ${upgrade.currencyType === 'coins' ? '🪙' : '💎'}`}
            </div>
        `;
        
        if (upgrade.canUpgrade) {
            div.addEventListener('click', () => {
                this.app.soundManager.play('button');
                if (this.app.upgradeManager.purchaseUpgrade(upgrade.id)) {
                    this.renderUpgrades(); // Refresh the display
                }
            });
        }
        
        return div;
    }

    showLeaderboard() {
        const leaderboard = this.app.gameStateManager.getLeaderboard();
        const stats = this.app.gameStateManager.getStats();
        
        // Create leaderboard modal
        const modal = this.createModal('Leaderboard', `
            <div class="leaderboard-content">
                <div class="player-stats">
                    <h3>Your Stats</h3>
                    <div class="stat-grid">
                        <div class="stat-item">
                            <span class="stat-label">High Score:</span>
                            <span class="stat-value">${stats.highScore.toLocaleString()}</span>
                        </div>
                        <div class="stat-item">
                            <span class="stat-label">Games Played:</span>
                            <span class="stat-value">${stats.totalGamesPlayed}</span>
                        </div>
                        <div class="stat-item">
                            <span class="stat-label">Time Played:</span>
                            <span class="stat-value">${Math.floor(stats.totalTimePlayed / 60)}m</span>
                        </div>
                        <div class="stat-item">
                            <span class="stat-label">Achievements:</span>
                            <span class="stat-value">${stats.achievementsCount}</span>
                        </div>
                    </div>
                </div>
                <div class="leaderboard-list">
                    <h3>Top Scores</h3>
                    ${leaderboard.map(entry => `
                        <div class="leaderboard-entry ${entry.isPlayer ? 'player' : ''}">
                            <span class="rank">#${entry.rank}</span>
                            <span class="name">${entry.name}</span>
                            <span class="score">${entry.score.toLocaleString()}</span>
                        </div>
                    `).join('')}
                </div>
            </div>
        `);
        
        document.body.appendChild(modal);
    }

    showPremiumOffer() {
        const modal = this.createModal('Premium Upgrade', `
            <div class="premium-offer-content">
                <div class="premium-features">
                    <h3>🌟 Premium Benefits</h3>
                    <ul>
                        <li>✨ 2x Coin & Gem earnings</li>
                        <li>🚀 Exclusive premium ship skins</li>
                        <li>⚡ Start with power-ups</li>
                        <li>🛡️ Extra life each game</li>
                        <li>🎯 Advanced weapon upgrades</li>
                        <li>📊 Detailed statistics</li>
                        <li>🚫 Remove all ads</li>
                    </ul>
                </div>
                <div class="premium-pricing">
                    <div class="price-tag">
                        <span class="price">$4.99</span>
                        <span class="period">One-time payment</span>
                    </div>
                    <button class="btn-premium-purchase" onclick="this.closest('.modal').remove(); window.gameApp.ui.purchasePremium();">
                        <i class="fas fa-crown"></i> Get Premium Now
                    </button>
                </div>
            </div>
        `);
        
        document.body.appendChild(modal);
    }

    purchasePremium() {
        // Simulate premium purchase
        this.showNotification('Premium Activated!', 'Enjoy your new benefits!', 'success');
        
        // Apply premium benefits
        this.app.currencyManager.setPremiumMultiplier(2.0, 2.0);
        
        // Track purchase
        this.app.analytics.trackEvent('premium_purchase', {
            price: 4.99,
            currency: 'USD'
        });
        
        // Update UI to reflect premium status
        document.getElementById('premiumBtn').innerHTML = '<i class="fas fa-crown"></i> PREMIUM ACTIVE';
        document.getElementById('premiumBtn').disabled = true;
    }

    watchAd() {
        // Show ad through ad manager
        this.app.adManager.showRewardedAd(() => {
            // Reward callback
            const bonusCoins = 50;
            const bonusGems = 1;
            
            this.app.currencyManager.addCoins(bonusCoins);
            this.app.currencyManager.addGems(bonusGems);
            
            this.showNotification('Ad Bonus!', `+${bonusCoins} coins, +${bonusGems} gems`, 'success');
        });
    }

    showNotification(title, message, type = 'info') {
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        
        notification.innerHTML = `
            <div class="notification-content">
                <div class="notification-title">${title}</div>
                <div class="notification-message">${message}</div>
            </div>
            <button class="notification-close" onclick="this.parentElement.remove();">×</button>
        `;
        
        this.elements.notifications.appendChild(notification);
        
        // Auto-remove after 5 seconds
        setTimeout(() => {
            if (notification.parentElement) {
                notification.classList.add('notification-fade-out');
                setTimeout(() => {
                    if (notification.parentElement) {
                        notification.remove();
                    }
                }, 300);
            }
        }, 5000);
        
        // Add entrance animation
        setTimeout(() => {
            notification.classList.add('notification-show');
        }, 10);
    }

    createModal(title, content) {
        const modal = document.createElement('div');
        modal.className = 'modal';
        
        modal.innerHTML = `
            <div class="modal-overlay" onclick="this.parentElement.remove();"></div>
            <div class="modal-content">
                <div class="modal-header">
                    <h2>${title}</h2>
                    <button class="modal-close" onclick="this.closest('.modal').remove();">×</button>
                </div>
                <div class="modal-body">
                    ${content}
                </div>
            </div>
        `;
        
        return modal;
    }

    checkWelcomeBonus() {
        // Check if player can claim daily bonus
        if (this.app.currencyManager.canClaimDailyBonus()) {
            setTimeout(() => {
                const modal = this.createModal('Welcome Back!', `
                    <div class="daily-bonus-content">
                        <div class="bonus-icon">🎁</div>
                        <h3>Daily Bonus Available!</h3>
                        <p>Claim your daily reward to get back into the action!</p>
                        <div class="bonus-items">
                            <div class="bonus-item">
                                <i class="fas fa-coins"></i>
                                <span>50 Coins</span>
                            </div>
                            <div class="bonus-item">
                                <i class="fas fa-gem"></i>
                                <span>1 Gem</span>
                            </div>
                        </div>
                        <button class="btn-primary" onclick="window.gameApp.currencyManager.claimDailyBonus(); this.closest('.modal').remove();">
                            Claim Bonus
                        </button>
                    </div>
                `);
                
                document.body.appendChild(modal);
            }, 1000);
        }
    }

    // Update methods called by the game
    update() {
        // Update power-up indicator
        if (this.powerUpIndicatorTimer > 0) {
            this.powerUpIndicatorTimer--;
            if (this.powerUpIndicatorTimer <= 0) {
                this.hidePowerUpIndicator();
            }
        }
    }
}
