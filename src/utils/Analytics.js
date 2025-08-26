export class Analytics {
    constructor() {
        this.sessionId = this.generateSessionId();
        this.events = [];
        this.sessionStartTime = Date.now();
        this.enabled = true;
        
        // Configuration
        this.config = {
            endpoint: process.env.ANALYTICS_ENDPOINT || 'https://api.example.com/analytics',
            apiKey: process.env.ANALYTICS_API_KEY || '',
            batchSize: 10,
            flushInterval: 30000, // 30 seconds
            maxRetries: 3
        };
        
        this.init();
    }

    init() {
        this.trackSessionStart();
        this.setupPeriodicFlush();
        this.setupBeforeUnloadHandler();
        
        // Track page visibility changes
        document.addEventListener('visibilitychange', () => {
            if (document.hidden) {
                this.trackEvent('session_pause');
                this.flush();
            } else {
                this.trackEvent('session_resume');
            }
        });
    }

    generateSessionId() {
        return 'session_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    }

    trackEvent(eventName, properties = {}) {
        if (!this.enabled) return;
        
        const event = {
            event: eventName,
            timestamp: Date.now(),
            sessionId: this.sessionId,
            properties: {
                ...properties,
                userAgent: navigator.userAgent,
                url: window.location.href,
                referrer: document.referrer,
                screenResolution: `${screen.width}x${screen.height}`,
                viewportSize: `${window.innerWidth}x${window.innerHeight}`,
                language: navigator.language,
                platform: navigator.platform,
                sessionDuration: Date.now() - this.sessionStartTime
            }
        };
        
        this.events.push(event);
        
        console.log('Analytics Event:', event);
        
        // Auto-flush if batch size reached
        if (this.events.length >= this.config.batchSize) {
            this.flush();
        }
    }

    trackSessionStart() {
        this.trackEvent('session_start', {
            gameVersion: '1.0.0',
            buildNumber: '001',
            userId: this.getUserId()
        });
    }

    trackGameEvent(eventName, gameData = {}) {
        this.trackEvent(`game_${eventName}`, {
            ...gameData,
            category: 'gameplay'
        });
    }

    trackUIEvent(eventName, uiData = {}) {
        this.trackEvent(`ui_${eventName}`, {
            ...uiData,
            category: 'ui'
        });
    }

    trackPurchaseEvent(purchaseData) {
        this.trackEvent('purchase', {
            ...purchaseData,
            category: 'monetization',
            revenue: purchaseData.price || 0,
            currency: purchaseData.currency || 'USD'
        });
    }

    trackError(error, context = {}) {
        this.trackEvent('error', {
            error: error.message,
            stack: error.stack,
            context: context,
            category: 'error'
        });
    }

    trackPerformance(metricName, value, unit = 'ms') {
        this.trackEvent('performance', {
            metric: metricName,
            value: value,
            unit: unit,
            category: 'performance'
        });
    }

    async flush() {
        if (this.events.length === 0) return;
        
        const eventsToSend = [...this.events];
        this.events = [];
        
        try {
            await this.sendEvents(eventsToSend);
        } catch (error) {
            console.error('Failed to send analytics events:', error);
            // Re-add events to queue for retry
            this.events.unshift(...eventsToSend);
        }
    }

    async sendEvents(events, retryCount = 0) {
        if (!this.config.apiKey || !this.config.endpoint) {
            // If no API key or endpoint, just log locally
            this.logEventsLocally(events);
            return;
        }
        
        try {
            const response = await fetch(this.config.endpoint, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${this.config.apiKey}`
                },
                body: JSON.stringify({
                    events: events,
                    sessionId: this.sessionId,
                    timestamp: Date.now()
                })
            });
            
            if (!response.ok) {
                throw new Error(`Analytics API error: ${response.status}`);
            }
            
            console.log(`Sent ${events.length} analytics events`);
            
        } catch (error) {
            if (retryCount < this.config.maxRetries) {
                console.log(`Retrying analytics send (${retryCount + 1}/${this.config.maxRetries})`);
                await new Promise(resolve => setTimeout(resolve, 1000 * (retryCount + 1)));
                return this.sendEvents(events, retryCount + 1);
            } else {
                throw error;
            }
        }
    }

    logEventsLocally(events) {
        // Store events locally for debugging or later upload
        try {
            const existingEvents = JSON.parse(localStorage.getItem('analytics_events') || '[]');
            existingEvents.push(...events);
            
            // Keep only last 1000 events to prevent storage overflow
            if (existingEvents.length > 1000) {
                existingEvents.splice(0, existingEvents.length - 1000);
            }
            
            localStorage.setItem('analytics_events', JSON.stringify(existingEvents));
        } catch (error) {
            console.error('Failed to store analytics events locally:', error);
        }
    }

    setupPeriodicFlush() {
        setInterval(() => {
            this.flush();
        }, this.config.flushInterval);
    }

    setupBeforeUnloadHandler() {
        window.addEventListener('beforeunload', () => {
            this.trackEvent('session_end', {
                sessionDuration: Date.now() - this.sessionStartTime
            });
            
            // Use sendBeacon for reliable delivery during page unload
            this.sendBeacon();
        });
    }

    sendBeacon() {
        if (this.events.length === 0) return;
        
        const data = JSON.stringify({
            events: this.events,
            sessionId: this.sessionId,
            timestamp: Date.now()
        });
        
        if (navigator.sendBeacon && this.config.endpoint) {
            navigator.sendBeacon(this.config.endpoint, data);
        }
    }

    getUserId() {
        let userId = localStorage.getItem('analytics_user_id');
        
        if (!userId) {
            userId = 'user_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
            localStorage.setItem('analytics_user_id', userId);
        }
        
        return userId;
    }

    // Game-specific tracking methods
    trackGameStart(gameMode = 'normal') {
        this.trackGameEvent('start', {
            gameMode: gameMode,
            timestamp: Date.now()
        });
    }

    trackGameEnd(gameData) {
        this.trackGameEvent('end', {
            score: gameData.score || 0,
            wave: gameData.wave || 1,
            duration: gameData.duration || 0,
            coinsEarned: gameData.coinsEarned || 0,
            gemsEarned: gameData.gemsEarned || 0,
            enemiesKilled: gameData.enemiesKilled || 0,
            powerUpsUsed: gameData.powerUpsUsed || 0,
            timestamp: Date.now()
        });
    }

    trackLevelUp(upgradeData) {
        this.trackGameEvent('upgrade', {
            upgradeId: upgradeData.upgradeId,
            newLevel: upgradeData.newLevel,
            cost: upgradeData.cost,
            currency: upgradeData.currency
        });
    }

    trackAchievement(achievementData) {
        this.trackGameEvent('achievement', {
            achievementId: achievementData.id,
            achievementName: achievementData.name,
            timestamp: Date.now()
        });
    }

    trackAdImpression(adData) {
        this.trackEvent('ad_impression', {
            adType: adData.type || 'unknown',
            adProvider: adData.provider || 'unknown',
            placement: adData.placement || 'unknown',
            category: 'ads'
        });
    }

    trackAdClick(adData) {
        this.trackEvent('ad_click', {
            adType: adData.type || 'unknown',
            adProvider: adData.provider || 'unknown',
            placement: adData.placement || 'unknown',
            category: 'ads'
        });
    }

    trackAdReward(rewardData) {
        this.trackEvent('ad_reward', {
            adType: rewardData.type || 'rewarded',
            rewardType: rewardData.rewardType || 'unknown',
            rewardAmount: rewardData.amount || 0,
            category: 'ads'
        });
    }

    // A/B Testing support
    trackExperiment(experimentName, variant) {
        this.trackEvent('experiment', {
            experiment: experimentName,
            variant: variant,
            category: 'experiments'
        });
    }

    // Custom funnel tracking
    trackFunnelStep(funnelName, stepName, stepData = {}) {
        this.trackEvent('funnel_step', {
            funnel: funnelName,
            step: stepName,
            ...stepData,
            category: 'funnel'
        });
    }

    // Engagement tracking
    trackEngagement(engagementData) {
        this.trackEvent('engagement', {
            timeSpent: engagementData.timeSpent || 0,
            interactions: engagementData.interactions || 0,
            category: 'engagement'
        });
    }

    // Enable/disable analytics
    setEnabled(enabled) {
        this.enabled = enabled;
        
        if (!enabled) {
            this.events = []; // Clear pending events
        }
    }

    // Get analytics data for debugging
    getAnalyticsData() {
        return {
            sessionId: this.sessionId,
            sessionStartTime: this.sessionStartTime,
            eventsQueue: this.events.length,
            userId: this.getUserId(),
            enabled: this.enabled
        };
    }
}
