export class Shop {
    constructor(app) {
        this.app = app;
        this.currentTab = 'powerups';
        this.shopItems = new Map();
        
        this.setupShopData();
        this.setupEventListeners();
    }

    init() {
        this.renderShop();
    }

    setupShopData() {
        // Power-ups
        this.shopItems.set('powerups', [
            {
                id: 'rapid_fire_boost',
                name: 'Rapid Fire Boost',
                description: 'Start next game with rapid fire active',
                price: 100,
                currency: 'coins',
                icon: '⚡',
                type: 'consumable'
            },
            {
                id: 'shield_boost',
                name: 'Shield Boost',
                description: 'Start next game with shield active',
                price: 150,
                currency: 'coins',
                icon: '🛡️',
                type: 'consumable'
            },
            {
                id: 'double_coins',
                name: 'Double Coins',
                description: 'Earn 2x coins for next game',
                price: 200,
                currency: 'coins',
                icon: '💰',
                type: 'consumable'
            },
            {
                id: 'extra_life',
                name: 'Extra Life',
                description: 'Start next game with +1 life',
                price: 5,
                currency: 'gems',
                icon: '❤️',
                type: 'consumable'
            }
        ]);

        // Cosmetics
        this.shopItems.set('cosmetics', [
            {
                id: 'ship_red',
                name: 'Crimson Fighter',
                description: 'A sleek red ship design',
                price: 500,
                currency: 'coins',
                icon: '🚀',
                type: 'cosmetic',
                category: 'ship'
            },
            {
                id: 'ship_gold',
                name: 'Golden Eagle',
                description: 'Luxury golden ship',
                price: 10,
                currency: 'gems',
                icon: '✨',
                type: 'cosmetic',
                category: 'ship'
            },
            {
                id: 'trail_rainbow',
                name: 'Rainbow Trail',
                description: 'Colorful engine trail effect',
                price: 300,
                currency: 'coins',
                icon: '🌈',
                type: 'cosmetic',
                category: 'trail'
            },
            {
                id: 'bullets_laser',
                name: 'Laser Bullets',
                description: 'High-tech laser bullet effects',
                price: 8,
                currency: 'gems',
                icon: '🔫',
                type: 'cosmetic',
                category: 'bullets'
            }
        ]);

        // Premium packages
        this.shopItems.set('premium', [
            {
                id: 'coin_pack_small',
                name: 'Coin Pack Small',
                description: '500 coins',
                price: 0.99,
                currency: 'usd',
                icon: '🪙',
                type: 'iap',
                coins: 500
            },
            {
                id: 'coin_pack_medium',
                name: 'Coin Pack Medium',
                description: '1,200 coins (20% bonus)',
                price: 1.99,
                currency: 'usd',
                icon: '💰',
                type: 'iap',
                coins: 1200
            },
            {
                id: 'coin_pack_large',
                name: 'Coin Pack Large',
                description: '3,000 coins (50% bonus)',
                price: 3.99,
                currency: 'usd',
                icon: '💎',
                type: 'iap',
                coins: 3000
            },
            {
                id: 'gem_pack_small',
                name: 'Gem Pack Small',
                description: '10 gems',
                price: 1.99,
                currency: 'usd',
                icon: '💎',
                type: 'iap',
                gems: 10
            },
            {
                id: 'gem_pack_medium',
                name: 'Gem Pack Medium',
                description: '25 gems (25% bonus)',
                price: 3.99,
                currency: 'usd',
                icon: '💎',
                type: 'iap',
                gems: 25
            },
            {
                id: 'starter_pack',
                name: 'Starter Pack',
                description: '1000 coins + 5 gems + power-ups',
                price: 4.99,
                currency: 'usd',
                icon: '🎁',
                type: 'iap',
                coins: 1000,
                gems: 5,
                special: true
            }
        ]);
    }

    setupEventListeners() {
        // Tab switching
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.app.soundManager.play('button');
                this.switchTab(e.target.dataset.tab);
            });
        });
    }

    show() {
        document.getElementById('shopMenu').classList.add('active');
        this.renderShop();
        this.app.analytics.trackEvent('shop_open');
    }

    hide() {
        document.getElementById('shopMenu').classList.remove('active');
        this.app.ui.showMenu('start');
    }

    switchTab(tabName) {
        this.currentTab = tabName;
        
        // Update tab buttons
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        document.querySelector(`[data-tab="${tabName}"]`).classList.add('active');
        
        this.renderShop();
    }

    renderShop() {
        const shopItemsContainer = document.getElementById('shopItems');
        shopItemsContainer.innerHTML = '';
        
        const items = this.shopItems.get(this.currentTab) || [];
        
        items.forEach(item => {
            const itemElement = this.createShopItemElement(item);
            shopItemsContainer.appendChild(itemElement);
        });
    }

    createShopItemElement(item) {
        const div = document.createElement('div');
        div.className = `shop-item ${item.type}`;
        
        const canAfford = this.canAffordItem(item);
        const isOwned = this.isItemOwned(item);
        
        if (!canAfford && !isOwned) {
            div.classList.add('unaffordable');
        }
        
        if (isOwned && item.type === 'cosmetic') {
            div.classList.add('owned');
        }

        const priceDisplay = this.getPriceDisplay(item);
        
        div.innerHTML = `
            <div class="shop-item-icon">${item.icon}</div>
            <div class="shop-item-info">
                <div class="shop-item-name">${item.name}</div>
                <div class="shop-item-description">${item.description}</div>
            </div>
            <div class="shop-item-price">
                ${priceDisplay}
            </div>
            ${item.special ? '<div class="shop-item-badge">BEST VALUE</div>' : ''}
        `;
        
        // Add click handler
        if (canAfford || item.type === 'iap') {
            div.addEventListener('click', () => {
                this.app.soundManager.play('button');
                this.purchaseItem(item);
            });
            div.style.cursor = 'pointer';
        }
        
        return div;
    }

    getPriceDisplay(item) {
        if (item.type === 'iap') {
            return `$${item.price}`;
        }
        
        if (this.isItemOwned(item) && item.type === 'cosmetic') {
            return 'OWNED';
        }
        
        const currencyIcon = item.currency === 'coins' ? '🪙' : '💎';
        return `${item.price} ${currencyIcon}`;
    }

    canAffordItem(item) {
        if (item.type === 'iap') {
            return true; // Always available for purchase
        }
        
        if (this.isItemOwned(item) && item.type === 'cosmetic') {
            return false; // Already owned
        }
        
        const cost = {};
        cost[item.currency] = item.price;
        return this.app.currencyManager.canAfford(cost);
    }

    isItemOwned(item) {
        // Check if cosmetic item is owned
        if (item.type === 'cosmetic') {
            const ownedItems = this.getOwnedCosmetics();
            return ownedItems.includes(item.id);
        }
        
        return false; // Consumables and IAPs are not "owned"
    }

    getOwnedCosmetics() {
        try {
            const savedCosmetics = localStorage.getItem('cosmicDefender_cosmetics');
            return savedCosmetics ? JSON.parse(savedCosmetics) : [];
        } catch (error) {
            return [];
        }
    }

    saveOwnedCosmetic(itemId) {
        try {
            const ownedItems = this.getOwnedCosmetics();
            if (!ownedItems.includes(itemId)) {
                ownedItems.push(itemId);
                localStorage.setItem('cosmicDefender_cosmetics', JSON.stringify(ownedItems));
            }
        } catch (error) {
            console.error('Failed to save cosmetic:', error);
        }
    }

    purchaseItem(item) {
        if (item.type === 'iap') {
            this.purchaseIAP(item);
            return;
        }
        
        if (!this.canAffordItem(item)) {
            this.showInsufficientFundsMessage(item);
            return;
        }
        
        // Process purchase
        const cost = {};
        cost[item.currency] = item.price;
        
        if (this.app.currencyManager.purchase(cost)) {
            this.processPurchase(item);
            this.renderShop(); // Refresh display
            
            // Track purchase
            this.app.analytics.trackEvent('shop_purchase', {
                item: item.id,
                price: item.price,
                currency: item.currency,
                type: item.type
            });
        }
    }

    processPurchase(item) {
        switch (item.type) {
            case 'consumable':
                this.activateConsumable(item);
                break;
            case 'cosmetic':
                this.unlockCosmetic(item);
                break;
        }
        
        this.app.ui.showNotification('Purchase Successful!', `${item.name} acquired`, 'success');
    }

    activateConsumable(item) {
        // Store active consumables for next game
        const activeConsumables = this.getActiveConsumables();
        activeConsumables.push({
            id: item.id,
            name: item.name,
            timestamp: Date.now()
        });
        
        try {
            localStorage.setItem('cosmicDefender_consumables', JSON.stringify(activeConsumables));
        } catch (error) {
            console.error('Failed to save consumable:', error);
        }
    }

    unlockCosmetic(item) {
        this.saveOwnedCosmetic(item.id);
        
        // Auto-equip the new cosmetic
        this.equipCosmetic(item);
    }

    equipCosmetic(item) {
        try {
            const equippedCosmetics = this.getEquippedCosmetics();
            equippedCosmetics[item.category] = item.id;
            localStorage.setItem('cosmicDefender_equipped', JSON.stringify(equippedCosmetics));
        } catch (error) {
            console.error('Failed to equip cosmetic:', error);
        }
    }

    getActiveConsumables() {
        try {
            const savedConsumables = localStorage.getItem('cosmicDefender_consumables');
            return savedConsumables ? JSON.parse(savedConsumables) : [];
        } catch (error) {
            return [];
        }
    }

    getEquippedCosmetics() {
        try {
            const equippedCosmetics = localStorage.getItem('cosmicDefender_equipped');
            return equippedCosmetics ? JSON.parse(equippedCosmetics) : {};
        } catch (error) {
            return {};
        }
    }

    purchaseIAP(item) {
        // In a real implementation, this would integrate with platform payment systems
        // For demo purposes, we'll simulate the purchase
        
        const confirmPurchase = confirm(`Purchase ${item.name} for $${item.price}?`);
        
        if (confirmPurchase) {
            // Simulate successful payment
            if (item.coins) {
                this.app.currencyManager.addCoins(item.coins);
            }
            
            if (item.gems) {
                this.app.currencyManager.addGems(item.gems);
            }
            
            // Special starter pack bonuses
            if (item.id === 'starter_pack') {
                this.activateConsumable({ id: 'rapid_fire_boost', name: 'Rapid Fire Boost' });
                this.activateConsumable({ id: 'shield_boost', name: 'Shield Boost' });
                this.activateConsumable({ id: 'extra_life', name: 'Extra Life' });
            }
            
            this.app.ui.showNotification('Purchase Complete!', `${item.name} added to your account`, 'success');
            
            // Track IAP
            this.app.analytics.trackEvent('iap_purchase', {
                item: item.id,
                price: item.price,
                coins: item.coins || 0,
                gems: item.gems || 0
            });
        }
    }

    showInsufficientFundsMessage(item) {
        const currencyName = item.currency === 'coins' ? 'coins' : 'gems';
        const currencyIcon = item.currency === 'coins' ? '🪙' : '💎';
        
        this.app.ui.showNotification(
            'Insufficient Funds',
            `You need ${item.price} ${currencyIcon} to purchase this item`,
            'error'
        );
        
        // Suggest purchasing currency if it's a premium item
        if (item.currency === 'gems') {
            setTimeout(() => {
                const suggestModal = this.app.ui.createModal('Need More Gems?', `
                    <div class="currency-suggestion">
                        <p>You don't have enough gems for this purchase.</p>
                        <p>Get more gems to unlock premium items!</p>
                        <button class="btn-primary" onclick="this.closest('.modal').remove(); window.gameApp.ui.switchTab('premium');">
                            Get More Gems
                        </button>
                    </div>
                `);
                document.body.appendChild(suggestModal);
            }, 2000);
        }
    }

    // Apply consumables at game start
    applyConsumables() {
        const activeConsumables = this.getActiveConsumables();
        const appliedConsumables = [];
        
        activeConsumables.forEach(consumable => {
            // Apply consumable effects
            switch (consumable.id) {
                case 'rapid_fire_boost':
                    if (this.app.game.player) {
                        this.app.game.player.activatePowerUp('rapid_fire');
                        this.app.ui.showPowerUpIndicator('rapid_fire');
                    }
                    break;
                case 'shield_boost':
                    if (this.app.game.player) {
                        this.app.game.player.activatePowerUp('shield');
                        this.app.ui.showPowerUpIndicator('shield');
                    }
                    break;
                case 'double_coins':
                    this.app.currencyManager.setPremiumMultiplier(2.0, 1.0);
                    break;
                case 'extra_life':
                    if (this.app.game) {
                        this.app.game.lives++;
                        this.app.ui.updateHUD(this.app.game.lives, this.app.game.score);
                    }
                    break;
            }
            
            appliedConsumables.push(consumable.name);
        });
        
        // Clear consumed items
        try {
            localStorage.removeItem('cosmicDefender_consumables');
        } catch (error) {
            console.error('Failed to clear consumables:', error);
        }
        
        // Notify player of applied bonuses
        if (appliedConsumables.length > 0) {
            this.app.ui.showNotification(
                'Bonuses Applied!',
                appliedConsumables.join(', '),
                'success'
            );
        }
    }
}
