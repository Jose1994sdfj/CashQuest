export class GameStateManager {
    constructor() {
        this.highScore = 0;
        this.totalGamesPlayed = 0;
        this.totalTimePlayed = 0;
        this.achievements = [];
        this.settings = {
            soundEnabled: true,
            musicEnabled: true,
            vibrationEnabled: true,
            graphicsQuality: 'high'
        };
        
        this.storageKey = 'cosmicDefender_gameState';
    }

    async init() {
        this.loadState();
    }

    loadState() {
        try {
            const savedState = localStorage.getItem(this.storageKey);
            if (savedState) {
                const state = JSON.parse(savedState);
                
                this.highScore = state.highScore || 0;
                this.totalGamesPlayed = state.totalGamesPlayed || 0;
                this.totalTimePlayed = state.totalTimePlayed || 0;
                this.achievements = state.achievements || [];
                this.settings = { ...this.settings, ...state.settings };
                
                console.log('Game state loaded:', state);
            }
        } catch (error) {
            console.error('Failed to load game state:', error);
            this.resetState();
        }
    }

    saveState() {
        try {
            const state = {
                highScore: this.highScore,
                totalGamesPlayed: this.totalGamesPlayed,
                totalTimePlayed: this.totalTimePlayed,
                achievements: this.achievements,
                settings: this.settings,
                lastSaved: Date.now()
            };
            
            localStorage.setItem(this.storageKey, JSON.stringify(state));
            console.log('Game state saved');
        } catch (error) {
            console.error('Failed to save game state:', error);
        }
    }

    updateHighScore(score) {
        if (score > this.highScore) {
            this.highScore = score;
            this.saveState();
            return true; // New high score
        }
        return false;
    }

    incrementGamesPlayed() {
        this.totalGamesPlayed++;
        this.saveState();
    }

    addPlayTime(seconds) {
        this.totalTimePlayed += seconds;
        this.saveState();
    }

    unlockAchievement(achievementId) {
        if (!this.achievements.includes(achievementId)) {
            this.achievements.push(achievementId);
            this.saveState();
            return true; // Achievement unlocked
        }
        return false; // Already unlocked
    }

    hasAchievement(achievementId) {
        return this.achievements.includes(achievementId);
    }

    updateSetting(key, value) {
        this.settings[key] = value;
        this.saveState();
    }

    getSetting(key) {
        return this.settings[key];
    }

    resetState() {
        this.highScore = 0;
        this.totalGamesPlayed = 0;
        this.totalTimePlayed = 0;
        this.achievements = [];
        this.settings = {
            soundEnabled: true,
            musicEnabled: true,
            vibrationEnabled: true,
            graphicsQuality: 'high'
        };
        
        this.saveState();
    }

    getStats() {
        return {
            highScore: this.highScore,
            totalGamesPlayed: this.totalGamesPlayed,
            totalTimePlayed: this.totalTimePlayed,
            achievementsCount: this.achievements.length,
            averageScore: this.totalGamesPlayed > 0 ? Math.floor(this.highScore / this.totalGamesPlayed) : 0
        };
    }

    // Leaderboard functionality (local for now)
    getLeaderboard() {
        // In a real implementation, this would fetch from a server
        // For now, return local high score
        return [
            {
                rank: 1,
                name: 'You',
                score: this.highScore,
                isPlayer: true
            }
        ];
    }

    // Achievement system
    checkAchievements(gameData) {
        const achievements = [
            {
                id: 'first_game',
                name: 'First Flight',
                description: 'Play your first game',
                condition: () => this.totalGamesPlayed >= 1
            },
            {
                id: 'score_1000',
                name: 'Rising Star',
                description: 'Score 1,000 points',
                condition: () => gameData.score >= 1000
            },
            {
                id: 'score_5000',
                name: 'Space Ace',
                description: 'Score 5,000 points',
                condition: () => gameData.score >= 5000
            },
            {
                id: 'wave_10',
                name: 'Wave Rider',
                description: 'Reach wave 10',
                condition: () => gameData.wave >= 10
            },
            {
                id: 'coins_100',
                name: 'Coin Collector',
                description: 'Collect 100 coins in one game',
                condition: () => gameData.coinsCollected >= 100
            },
            {
                id: 'games_10',
                name: 'Dedicated Pilot',
                description: 'Play 10 games',
                condition: () => this.totalGamesPlayed >= 10
            }
        ];

        const newAchievements = [];
        
        achievements.forEach(achievement => {
            if (!this.hasAchievement(achievement.id) && achievement.condition()) {
                if (this.unlockAchievement(achievement.id)) {
                    newAchievements.push(achievement);
                }
            }
        });

        return newAchievements;
    }
}
