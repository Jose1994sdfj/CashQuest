export class AdManager {
    constructor() {
        this.initialized = false;
        this.adsEnabled = true;
        this.adProviders = new Map();
        this.currentAd = null;
        this.lastAdShown = 0;
        this.adCooldown = 30000; // 30 seconds between ads
        
        // Ad configuration
        this.config = {
            bannerAdUnit: process.env.BANNER_AD_UNIT || 'banner-test',
            interstitialAdUnit: process.env.INTERSTITIAL_AD_UNIT || 'interstitial-test',
            rewardedAdUnit: process.env.REWARDED_AD_UNIT || 'rewarded-test',
            testMode: process.env.NODE_ENV !== 'production'
        };
        
        this.init();
    }

    async init() {
        try {
            await this.initializeAdProviders();
            this.setupAdPlaceholders();
            this.initialized = true;
            console.log('Ad Manager initialized');
        } catch (error) {
            console.error('Failed to initialize Ad Manager:', error);
            this.adsEnabled = false;
        }
    }

    async initializeAdProviders() {
        // In a real implementation, you would integrate with actual ad SDKs
        // For example: Google AdMob, Unity Ads, etc.
        
        // Simulated ad provider initialization
        this.adProviders.set('admob', {
            name: 'AdMob',
            initialized: true,
            canShowBanner: true,
            canShowInterstitial: true,
            canShowRewarded: true
        });
        
        this.adProviders.set('unity', {
            name: 'Unity Ads',
            initialized: true,
            canShowBanner: false,
            canShowInterstitial: true,
            canShowRewarded: true
        });
    }

    setupAdPlaceholders() {
        // Create ad container elements
        this.createBannerAdContainer();
        this.createInterstitialAdContainer();
        this.createRewardedAdContainer();
    }

    createBannerAdContainer() {
        const bannerContainer = document.createElement('div');
        bannerContainer.id = 'bannerAdContainer';
        bannerContainer.className = 'ad-banner';
        bannerContainer.style.cssText = `
            position: fixed;
            bottom: 0;
            left: 0;
            width: 100%;
            height: 60px;
            background: #2a2a2a;
            display: none;
            justify-content: center;
            align-items: center;
            z-index: 1000;
            border-top: 1px solid #444;
        `;
        
        document.body.appendChild(bannerContainer);
    }

    createInterstitialAdContainer() {
        const interstitialContainer = document.createElement('div');
        interstitialContainer.id = 'interstitialAdContainer';
        interstitialContainer.className = 'ad-interstitial';
        interstitialContainer.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(0, 0, 0, 0.9);
            display: none;
            justify-content: center;
            align-items: center;
            z-index: 2000;
        `;
        
        document.body.appendChild(interstitialContainer);
    }

    createRewardedAdContainer() {
        const rewardedContainer = document.createElement('div');
        rewardedContainer.id = 'rewardedAdContainer';
        rewardedContainer.className = 'ad-rewarded';
        rewardedContainer.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(0, 0, 0, 0.95);
            display: none;
            justify-content: center;
            align-items: center;
            z-index: 2000;
        `;
        
        document.body.appendChild(rewardedContainer);
    }

    canShowAd() {
        if (!this.adsEnabled || !this.initialized) return false;
        
        const now = Date.now();
        return (now - this.lastAdShown) >= this.adCooldown;
    }

    showBannerAd(placement = 'bottom') {
        if (!this.canShowAd()) return false;
        
        const bannerContainer = document.getElementById('bannerAdContainer');
        if (!bannerContainer) return false;
        
        // Simulate ad loading and display
        this.simulateBannerAd(bannerContainer, placement);
        
        // Track ad impression
        if (window.gameApp && window.gameApp.analytics) {
            window.gameApp.analytics.trackAdImpression({
                type: 'banner',
                placement: placement,
                provider: 'admob'
            });
        }
        
        this.lastAdShown = Date.now();
        return true;
    }

    hideBannerAd() {
        const bannerContainer = document.getElementById('bannerAdContainer');
        if (bannerContainer) {
            bannerContainer.style.display = 'none';
            bannerContainer.innerHTML = '';
        }
    }

    showInterstitialAd(onComplete = null, onError = null) {
        if (!this.canShowAd()) {
            if (onError) onError('Ad cooldown active');
            return false;
        }
        
        const interstitialContainer = document.getElementById('interstitialAdContainer');
        if (!interstitialContainer) {
            if (onError) onError('Ad container not found');
            return false;
        }
        
        // Simulate interstitial ad
        this.simulateInterstitialAd(interstitialContainer, onComplete, onError);
        
        // Track ad impression
        if (window.gameApp && window.gameApp.analytics) {
            window.gameApp.analytics.trackAdImpression({
                type: 'interstitial',
                placement: 'fullscreen',
                provider: 'admob'
            });
        }
        
        this.lastAdShown = Date.now();
        return true;
    }

    showRewardedAd(onReward = null, onComplete = null, onError = null) {
        if (!this.initialized) {
            if (onError) onError('Ads not initialized');
            return false;
        }
        
        const rewardedContainer = document.getElementById('rewardedAdContainer');
        if (!rewardedContainer) {
            if (onError) onError('Ad container not found');
            return false;
        }
        
        // Simulate rewarded ad
        this.simulateRewardedAd(rewardedContainer, onReward, onComplete, onError);
        
        // Track ad impression
        if (window.gameApp && window.gameApp.analytics) {
            window.gameApp.analytics.trackAdImpression({
                type: 'rewarded',
                placement: 'reward',
                provider: 'admob'
            });
        }
        
        return true;
    }

    simulateBannerAd(container, placement) {
        container.innerHTML = `
            <div class="ad-placeholder" style="
                width: 320px;
                height: 50px;
                background: linear-gradient(45deg, #1e3c72, #2a5298);
                border-radius: 4px;
                display: flex;
                align-items: center;
                justify-content: center;
                color: white;
                font-size: 12px;
                position: relative;
            ">
                <span>🎮 Game Ad Banner</span>
                <button onclick="this.parentElement.parentElement.style.display='none'" style="
                    position: absolute;
                    top: 2px;
                    right: 4px;
                    background: none;
                    border: none;
                    color: white;
                    cursor: pointer;
                    font-size: 16px;
                ">×</button>
            </div>
        `;
        
        container.style.display = 'flex';
        
        // Auto-hide after 30 seconds
        setTimeout(() => {
            this.hideBannerAd();
        }, 30000);
    }

    simulateInterstitialAd(container, onComplete, onError) {
        container.innerHTML = `
            <div class="ad-content" style="
                width: 300px;
                height: 400px;
                background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                border-radius: 8px;
                display: flex;
                flex-direction: column;
                align-items: center;
                justify-content: center;
                color: white;
                position: relative;
                box-shadow: 0 10px 30px rgba(0,0,0,0.5);
            ">
                <div style="font-size: 24px; margin-bottom: 20px;">🎯</div>
                <h3 style="margin: 0 0 10px 0;">Awesome Game!</h3>
                <p style="margin: 0 0 20px 0; text-align: center; padding: 0 20px;">
                    Play the hottest new mobile game now!
                </p>
                <div style="display: flex; gap: 10px;">
                    <button class="ad-btn-close" style="
                        padding: 8px 16px;
                        background: rgba(255,255,255,0.2);
                        border: none;
                        border-radius: 4px;
                        color: white;
                        cursor: pointer;
                    ">Close</button>
                    <button class="ad-btn-install" style="
                        padding: 8px 16px;
                        background: #4CAF50;
                        border: none;
                        border-radius: 4px;
                        color: white;
                        cursor: pointer;
                    ">Install</button>
                </div>
                <div style="
                    position: absolute;
                    top: 10px;
                    right: 10px;
                    font-size: 12px;
                    opacity: 0.7;
                ">Ad</div>
            </div>
        `;
        
        container.style.display = 'flex';
        
        // Event listeners
        container.querySelector('.ad-btn-close').addEventListener('click', () => {
            this.closeInterstitialAd(container, onComplete);
        });
        
        container.querySelector('.ad-btn-install').addEventListener('click', () => {
            this.handleAdClick('interstitial');
            this.closeInterstitialAd(container, onComplete);
        });
        
        // Auto-close after 5 seconds
        setTimeout(() => {
            this.closeInterstitialAd(container, onComplete);
        }, 5000);
    }

    simulateRewardedAd(container, onReward, onComplete, onError) {
        let adWatched = false;
        
        container.innerHTML = `
            <div class="ad-content" style="
                width: 320px;
                height: 450px;
                background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
                border-radius: 8px;
                display: flex;
                flex-direction: column;
                align-items: center;
                justify-content: center;
                color: white;
                position: relative;
                box-shadow: 0 10px 30px rgba(0,0,0,0.5);
            ">
                <div style="font-size: 32px; margin-bottom: 20px;">💎</div>
                <h3 style="margin: 0 0 10px 0;">Watch Ad for Reward!</h3>
                <p style="margin: 0 0 20px 0; text-align: center; padding: 0 20px;">
                    Watch this video to earn bonus coins and gems!
                </p>
                <div class="ad-video-placeholder" style="
                    width: 280px;
                    height: 200px;
                    background: #000;
                    border-radius: 4px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    margin-bottom: 20px;
                ">
                    <div class="play-button" style="
                        width: 60px;
                        height: 60px;
                        background: rgba(255,255,255,0.9);
                        border-radius: 50%;
                        display: flex;
                        align-items: center;
                        justify-content: center;
                        cursor: pointer;
                    ">▶️</div>
                </div>
                <div class="ad-timer" style="margin-bottom: 15px; font-size: 14px;">
                    Click play to start (30s)
                </div>
                <button class="ad-btn-close" style="
                    padding: 8px 16px;
                    background: rgba(255,255,255,0.2);
                    border: none;
                    border-radius: 4px;
                    color: white;
                    cursor: pointer;
                " disabled>Close (available after ad)</button>
                <div style="
                    position: absolute;
                    top: 10px;
                    right: 10px;
                    font-size: 12px;
                    opacity: 0.7;
                ">Rewarded Ad</div>
            </div>
        `;
        
        container.style.display = 'flex';
        
        const playButton = container.querySelector('.play-button');
        const timer = container.querySelector('.ad-timer');
        const closeButton = container.querySelector('.ad-btn-close');
        
        playButton.addEventListener('click', () => {
            this.startRewardedAdTimer(timer, closeButton, () => {
                adWatched = true;
                if (onReward) {
                    onReward();
                    
                    // Track reward
                    if (window.gameApp && window.gameApp.analytics) {
                        window.gameApp.analytics.trackAdReward({
                            type: 'rewarded',
                            rewardType: 'currency',
                            amount: 50
                        });
                    }
                }
            });
        });
        
        closeButton.addEventListener('click', () => {
            this.closeRewardedAd(container, onComplete, adWatched);
        });
    }

    startRewardedAdTimer(timerElement, closeButton, onComplete) {
        let timeLeft = 30;
        
        const updateTimer = () => {
            timerElement.textContent = `Watching ad... ${timeLeft}s`;
            
            if (timeLeft <= 0) {
                timerElement.textContent = 'Ad complete! Claiming reward...';
                closeButton.disabled = false;
                closeButton.textContent = 'Claim Reward';
                
                setTimeout(() => {
                    onComplete();
                }, 1000);
            } else {
                timeLeft--;
                setTimeout(updateTimer, 1000);
            }
        };
        
        updateTimer();
    }

    closeInterstitialAd(container, onComplete) {
        container.style.display = 'none';
        container.innerHTML = '';
        
        if (onComplete) {
            onComplete();
        }
    }

    closeRewardedAd(container, onComplete, rewardClaimed) {
        container.style.display = 'none';
        container.innerHTML = '';
        
        if (onComplete) {
            onComplete(rewardClaimed);
        }
    }

    handleAdClick(adType) {
        // Track ad click
        if (window.gameApp && window.gameApp.analytics) {
            window.gameApp.analytics.trackAdClick({
                type: adType,
                provider: 'admob'
            });
        }
        
        console.log(`Ad clicked: ${adType}`);
    }

    // Ad frequency management
    shouldShowInterstitialAd() {
        // Logic to determine when to show interstitial ads
        // e.g., after every 3 game overs, or every 5 minutes
        
        if (!this.canShowAd()) return false;
        
        const gameStateManager = window.gameApp?.gameStateManager;
        if (!gameStateManager) return false;
        
        // Show after every 3 games
        return gameStateManager.totalGamesPlayed % 3 === 0;
    }

    // Ad provider management
    getAvailableProvider(adType) {
        for (const [key, provider] of this.adProviders) {
            if (provider.initialized) {
                switch (adType) {
                    case 'banner':
                        if (provider.canShowBanner) return key;
                        break;
                    case 'interstitial':
                        if (provider.canShowInterstitial) return key;
                        break;
                    case 'rewarded':
                        if (provider.canShowRewarded) return key;
                        break;
                }
            }
        }
        return null;
    }

    // Settings
    setAdsEnabled(enabled) {
        this.adsEnabled = enabled;
        
        if (!enabled) {
            this.hideBannerAd();
        }
    }

    isAdsEnabled() {
        return this.adsEnabled && this.initialized;
    }

    // Debugging
    getAdManagerStatus() {
        return {
            initialized: this.initialized,
            adsEnabled: this.adsEnabled,
            lastAdShown: this.lastAdShown,
            cooldownRemaining: Math.max(0, this.adCooldown - (Date.now() - this.lastAdShown)),
            providers: Array.from(this.adProviders.entries()).map(([key, provider]) => ({
                name: key,
                ...provider
            }))
        };
    }
}
