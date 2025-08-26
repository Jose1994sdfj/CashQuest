export class CurrencyManager {
    constructor() {
        this.coins = 0;
        this.gems = 0;
        this.totalCoinsEarned = 0;
        this.totalGemsEarned = 0;
        this.totalCoinsSpent = 0;
        this.totalGemsSpent = 0;
        
        this.storageKey = 'cosmicDefender_currency';
        
        // Currency configuration
        this.config = {
            coinMultiplier: 1.0,
            gemMultiplier: 1.0,
            dailyBonusCoins: 50,
            dailyBonusGems: 1,
            lastDailyBonus: 0
        };
    }

    async init() {
        this.loadState();
        this.checkDailyBonus();
    }

    loadState() {
        try {
            const savedState = localStorage.getItem(this.storageKey);
            if (savedState) {
                const state = JSON.parse(savedState);
                
                this.coins = state.coins || 0;
                this.gems = state.gems || 0;
                this.totalCoinsEarned = state.totalCoinsEarned || 0;
                this.totalGemsEarned = state.totalGemsEarned || 0;
                this.totalCoinsSpent = state.totalCoinsSpent || 0;
                this.totalGemsSpent = state.totalGemsSpent || 0;
                this.config = { ...this.config, ...state.config };
                
                console.log('Currency state loaded:', state);
            }
        } catch (error) {
            console.error('Failed to load currency state:', error);
            this.resetState();
        }
    }

    saveState() {
        try {
            const state = {
                coins: this.coins,
                gems: this.gems,
                totalCoinsEarned: this.totalCoinsEarned,
                totalGemsEarned: this.totalGemsEarned,
                totalCoinsSpent: this.totalCoinsSpent,
                totalGemsSpent: this.totalGemsSpent,
                config: this.config,
                lastSaved: Date.now()
            };
            
            localStorage.setItem(this.storageKey, JSON.stringify(state));
        } catch (error) {
            console.error('Failed to save currency state:', error);
        }
    }

    addCoins(amount) {
        const adjustedAmount = Math.floor(amount * this.config.coinMultiplier);
        this.coins += adjustedAmount;
        this.totalCoinsEarned += adjustedAmount;
        this.saveState();
        
        // Trigger currency update event
        this.onCurrencyUpdate();
        
        return adjustedAmount;
    }

    addGems(amount) {
        const adjustedAmount = Math.floor(amount * this.config.gemMultiplier);
        this.gems += adjustedAmount;
        this.totalGemsEarned += adjustedAmount;
        this.saveState();
        
        this.onCurrencyUpdate();
        
        return adjustedAmount;
    }

    spendCoins(amount) {
        if (this.coins >= amount) {
            this.coins -= amount;
            this.totalCoinsSpent += amount;
            this.saveState();
            this.onCurrencyUpdate();
            return true;
        }
        return false;
    }

    spendGems(amount) {
        if (this.gems >= amount) {
            this.gems -= amount;
            this.totalGemsSpent += amount;
            this.saveState();
            this.onCurrencyUpdate();
            return true;
        }
        return false;
    }

    canAfford(cost) {
        if (cost.coins && this.coins < cost.coins) return false;
        if (cost.gems && this.gems < cost.gems) return false;
        return true;
    }

    purchase(cost) {
        if (!this.canAfford(cost)) return false;
        
        if (cost.coins) this.spendCoins(cost.coins);
        if (cost.gems) this.spendGems(cost.gems);
        
        return true;
    }

    // Premium features
    purchaseCoins(packageId) {
        // In a real implementation, this would integrate with payment processing
        const packages = {
            small: { coins: 100, price: 0.99 },
            medium: { coins: 500, price: 3.99 },
            large: { coins: 1200, price: 6.99 },
            mega: { coins: 2500, price: 12.99 }
        };
        
        const package_ = packages[packageId];
        if (!package_) return false;
        
        // Simulate purchase success
        console.log(`Purchasing ${package_.coins} coins for $${package_.price}`);
        this.addCoins(package_.coins);
        
        // Track purchase for analytics
        if (window.gameApp && window.gameApp.analytics) {
            window.gameApp.analytics.trackEvent('coin_purchase', {
                package: packageId,
                coins: package_.coins,
                price: package_.price
            });
        }
        
        return true;
    }

    purchaseGems(packageId) {
        const packages = {
            small: { gems: 10, price: 1.99 },
            medium: { gems: 25, price: 3.99 },
            large: { gems: 60, price: 7.99 },
            mega: { gems: 150, price: 15.99 }
        };
        
        const package_ = packages[packageId];
        if (!package_) return false;
        
        console.log(`Purchasing ${package_.gems} gems for $${package_.price}`);
        this.addGems(package_.gems);
        
        if (window.gameApp && window.gameApp.analytics) {
            window.gameApp.analytics.trackEvent('gem_purchase', {
                package: packageId,
                gems: package_.gems,
                price: package_.price
            });
        }
        
        return true;
    }

    // Daily bonus system
    checkDailyBonus() {
        const now = Date.now();
        const lastBonus = this.config.lastDailyBonus;
        const oneDayMs = 24 * 60 * 60 * 1000;
        
        if (now - lastBonus >= oneDayMs) {
            this.claimDailyBonus();
        }
    }

    claimDailyBonus() {
        this.addCoins(this.config.dailyBonusCoins);
        this.addGems(this.config.dailyBonusGems);
        this.config.lastDailyBonus = Date.now();
        this.saveState();
        
        // Show notification
        if (window.gameApp && window.gameApp.ui) {
            window.gameApp.ui.showNotification('Daily Bonus Claimed!', 
                `+${this.config.dailyBonusCoins} coins, +${this.config.dailyBonusGems} gems`);
        }
        
        return {
            coins: this.config.dailyBonusCoins,
            gems: this.config.dailyBonusGems
        };
    }

    canClaimDailyBonus() {
        const now = Date.now();
        const lastBonus = this.config.lastDailyBonus;
        const oneDayMs = 24 * 60 * 60 * 1000;
        
        return now - lastBonus >= oneDayMs;
    }

    getTimeUntilNextBonus() {
        const now = Date.now();
        const lastBonus = this.config.lastDailyBonus;
        const oneDayMs = 24 * 60 * 60 * 1000;
        const nextBonus = lastBonus + oneDayMs;
        
        return Math.max(0, nextBonus - now);
    }

    // Multiplier system for premium features
    setPremiumMultiplier(coinMultiplier, gemMultiplier) {
        this.config.coinMultiplier = coinMultiplier;
        this.config.gemMultiplier = gemMultiplier;
        this.saveState();
    }

    resetState() {
        this.coins = 100; // Starting coins
        this.gems = 0;
        this.totalCoinsEarned = 100;
        this.totalGemsEarned = 0;
        this.totalCoinsSpent = 0;
        this.totalGemsSpent = 0;
        this.config = {
            coinMultiplier: 1.0,
            gemMultiplier: 1.0,
            dailyBonusCoins: 50,
            dailyBonusGems: 1,
            lastDailyBonus: 0
        };
        
        this.saveState();
    }

    getStats() {
        return {
            coins: this.coins,
            gems: this.gems,
            totalCoinsEarned: this.totalCoinsEarned,
            totalGemsEarned: this.totalGemsEarned,
            totalCoinsSpent: this.totalCoinsSpent,
            totalGemsSpent: this.totalGemsSpent,
            netWorth: this.coins + (this.gems * 10) // Rough value calculation
        };
    }

    onCurrencyUpdate() {
        // Update UI elements
        if (window.gameApp && window.gameApp.ui) {
            window.gameApp.ui.updateCurrency();
        }
        
        // Dispatch custom event for other components
        window.dispatchEvent(new CustomEvent('currencyUpdate', {
            detail: {
                coins: this.coins,
                gems: this.gems
            }
        }));
    }
}
