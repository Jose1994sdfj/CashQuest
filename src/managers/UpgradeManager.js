export class UpgradeManager {
    constructor() {
        this.upgrades = new Map();
        this.upgradeData = null;
        this.storageKey = 'cosmicDefender_upgrades';
    }

    async init() {
        await this.loadUpgradeData();
        this.loadState();
        this.initializeUpgrades();
    }

    async loadUpgradeData() {
        try {
            if (window.gameApp && window.gameApp.upgradesData) {
                this.upgradeData = window.gameApp.upgradesData;
            } else {
                // Fallback data
                this.upgradeData = this.getFallbackUpgradeData();
            }
        } catch (error) {
            console.error('Failed to load upgrade data:', error);
            this.upgradeData = this.getFallbackUpgradeData();
        }
    }

    getFallbackUpgradeData() {
        return {
            upgrades: [
                {
                    id: 'damage',
                    name: 'Weapon Damage',
                    description: 'Increase bullet damage',
                    icon: '⚔️',
                    maxLevel: 15,
                    baseCost: 50,
                    costMultiplier: 1.5,
                    currencyType: 'coins',
                    category: 'combat'
                },
                {
                    id: 'fire_rate',
                    name: 'Fire Rate',
                    description: 'Shoot faster',
                    icon: '🔥',
                    maxLevel: 12,
                    baseCost: 75,
                    costMultiplier: 1.6,
                    currencyType: 'coins',
                    category: 'combat'
                },
                {
                    id: 'speed',
                    name: 'Movement Speed',
                    description: 'Move faster',
                    icon: '💨',
                    maxLevel: 10,
                    baseCost: 60,
                    costMultiplier: 1.4,
                    currencyType: 'coins',
                    category: 'movement'
                },
                {
                    id: 'shield_duration',
                    name: 'Shield Duration',
                    description: 'Shield power-ups last longer',
                    icon: '🛡️',
                    maxLevel: 8,
                    baseCost: 2,
                    costMultiplier: 2.0,
                    currencyType: 'gems',
                    category: 'defense'
                },
                {
                    id: 'coin_magnet',
                    name: 'Coin Magnet',
                    description: 'Attract coins from further away',
                    icon: '🧲',
                    maxLevel: 5,
                    baseCost: 3,
                    costMultiplier: 1.8,
                    currencyType: 'gems',
                    category: 'economy'
                },
                {
                    id: 'score_multiplier',
                    name: 'Score Multiplier',
                    description: 'Earn more points',
                    icon: '⭐',
                    maxLevel: 7,
                    baseCost: 5,
                    costMultiplier: 2.2,
                    currencyType: 'gems',
                    category: 'economy'
                }
            ]
        };
    }

    initializeUpgrades() {
        this.upgradeData.upgrades.forEach(upgradeData => {
            if (!this.upgrades.has(upgradeData.id)) {
                this.upgrades.set(upgradeData.id, {
                    level: 0,
                    data: upgradeData
                });
            }
        });
    }

    loadState() {
        try {
            const savedState = localStorage.getItem(this.storageKey);
            if (savedState) {
                const state = JSON.parse(savedState);
                
                Object.entries(state.upgrades || {}).forEach(([id, data]) => {
                    if (this.upgrades.has(id)) {
                        this.upgrades.get(id).level = data.level || 0;
                    }
                });
                
                console.log('Upgrade state loaded:', state);
            }
        } catch (error) {
            console.error('Failed to load upgrade state:', error);
        }
    }

    saveState() {
        try {
            const upgradeState = {};
            this.upgrades.forEach((upgrade, id) => {
                upgradeState[id] = {
                    level: upgrade.level
                };
            });
            
            const state = {
                upgrades: upgradeState,
                lastSaved: Date.now()
            };
            
            localStorage.setItem(this.storageKey, JSON.stringify(state));
        } catch (error) {
            console.error('Failed to save upgrade state:', error);
        }
    }

    getUpgradeLevel(upgradeId) {
        const upgrade = this.upgrades.get(upgradeId);
        return upgrade ? upgrade.level : 0;
    }

    getUpgradeData(upgradeId) {
        const upgrade = this.upgrades.get(upgradeId);
        return upgrade ? upgrade.data : null;
    }

    getUpgradeCost(upgradeId) {
        const upgrade = this.upgrades.get(upgradeId);
        if (!upgrade) return null;
        
        const data = upgrade.data;
        const level = upgrade.level;
        
        if (level >= data.maxLevel) return null; // Already maxed
        
        return Math.floor(data.baseCost * Math.pow(data.costMultiplier, level));
    }

    canUpgrade(upgradeId) {
        const upgrade = this.upgrades.get(upgradeId);
        if (!upgrade) return false;
        
        const data = upgrade.data;
        if (upgrade.level >= data.maxLevel) return false;
        
        const cost = this.getUpgradeCost(upgradeId);
        if (!cost) return false;
        
        // Check if player can afford it
        if (window.gameApp && window.gameApp.currencyManager) {
            const currencyManager = window.gameApp.currencyManager;
            const costObj = {};
            costObj[data.currencyType] = cost;
            return currencyManager.canAfford(costObj);
        }
        
        return false;
    }

    purchaseUpgrade(upgradeId) {
        if (!this.canUpgrade(upgradeId)) return false;
        
        const upgrade = this.upgrades.get(upgradeId);
        const data = upgrade.data;
        const cost = this.getUpgradeCost(upgradeId);
        
        // Deduct currency
        if (window.gameApp && window.gameApp.currencyManager) {
            const currencyManager = window.gameApp.currencyManager;
            const costObj = {};
            costObj[data.currencyType] = cost;
            
            if (currencyManager.purchase(costObj)) {
                upgrade.level++;
                this.saveState();
                
                // Track purchase
                if (window.gameApp.analytics) {
                    window.gameApp.analytics.trackEvent('upgrade_purchase', {
                        upgradeId: upgradeId,
                        level: upgrade.level,
                        cost: cost,
                        currency: data.currencyType
                    });
                }
                
                // Show notification
                if (window.gameApp.ui) {
                    window.gameApp.ui.showNotification(
                        `${data.name} Upgraded!`,
                        `Level ${upgrade.level}/${data.maxLevel}`
                    );
                }
                
                return true;
            }
        }
        
        return false;
    }

    getAllUpgrades() {
        const upgrades = [];
        
        this.upgrades.forEach((upgrade, id) => {
            const cost = this.getUpgradeCost(id);
            const canUpgrade = this.canUpgrade(id);
            
            upgrades.push({
                id: id,
                name: upgrade.data.name,
                description: upgrade.data.description,
                icon: upgrade.data.icon,
                level: upgrade.level,
                maxLevel: upgrade.data.maxLevel,
                cost: cost,
                currencyType: upgrade.data.currencyType,
                category: upgrade.data.category,
                canUpgrade: canUpgrade,
                isMaxed: upgrade.level >= upgrade.data.maxLevel
            });
        });
        
        return upgrades;
    }

    getUpgradesByCategory(category) {
        return this.getAllUpgrades().filter(upgrade => upgrade.category === category);
    }

    getUpgradeEffect(upgradeId, level = null) {
        const upgrade = this.upgrades.get(upgradeId);
        if (!upgrade) return 0;
        
        const currentLevel = level !== null ? level : upgrade.level;
        
        // Define upgrade effects
        const effects = {
            damage: currentLevel * 0.2, // +20% damage per level
            fire_rate: currentLevel, // Reduces shoot delay
            speed: currentLevel * 0.5, // +0.5 speed per level
            shield_duration: currentLevel * 2, // +2 seconds per level
            coin_magnet: currentLevel * 10, // +10 pixel radius per level
            score_multiplier: currentLevel * 0.1 // +10% score per level
        };
        
        return effects[upgradeId] || 0;
    }

    getTotalUpgradeValue() {
        let totalValue = 0;
        
        this.upgrades.forEach(upgrade => {
            const data = upgrade.data;
            for (let i = 0; i < upgrade.level; i++) {
                totalValue += Math.floor(data.baseCost * Math.pow(data.costMultiplier, i));
            }
        });
        
        return totalValue;
    }

    resetUpgrades() {
        this.upgrades.forEach(upgrade => {
            upgrade.level = 0;
        });
        this.saveState();
        
        if (window.gameApp && window.gameApp.ui) {
            window.gameApp.ui.showNotification('Upgrades Reset', 'All upgrades have been reset to level 0');
        }
    }

    // Prestige system for advanced players
    getPrestigeUpgrades() {
        return [
            {
                id: 'prestige_damage',
                name: 'Prestige Damage',
                description: 'Permanent damage boost',
                requirement: 'Reach level 10 in all combat upgrades',
                cost: { gems: 50 },
                effect: '+50% base damage'
            },
            {
                id: 'prestige_income',
                name: 'Prestige Income',
                description: 'Earn more currency',
                requirement: 'Spend 10,000 coins on upgrades',
                cost: { gems: 75 },
                effect: '+25% coin and gem drops'
            }
        ];
    }
}
