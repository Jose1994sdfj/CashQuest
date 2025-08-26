# Overview

Cosmic Defender is a premium space shooter browser game built with vanilla JavaScript and HTML5 Canvas. The game features a player-controlled spaceship defending against waves of enemies, with a comprehensive upgrade system, multiple currencies (coins and gems), power-ups, and monetization features including ads and premium purchases. The architecture follows a modular design with separate managers for different game systems, making it maintainable and extensible.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
- **Pure JavaScript ES6+ modules** with no framework dependencies
- **HTML5 Canvas rendering** for high-performance 2D graphics
- **Modular component system** with clear separation of concerns
- **Event-driven architecture** for UI interactions and game state changes
- **CSS-based UI overlay** for menus, HUD, and shop interfaces

## Game Engine Structure
- **Game Loop**: Centralized update/render cycle using requestAnimationFrame
- **Entity System**: Separate classes for Player, Enemy, Bullet, Coin, and PowerUp entities
- **Physics System**: Basic 2D physics with collision detection and movement
- **Rendering Pipeline**: Layer-based rendering with particle effects and animations

## State Management
- **GameStateManager**: Handles game progression, high scores, and persistent settings
- **CurrencyManager**: Manages coins, gems, and all monetary transactions
- **UpgradeManager**: Processes upgrade purchases and applies effects to gameplay
- **SoundManager**: Controls audio playback with Web Audio API integration

## Data Persistence
- **Local Storage**: All game data persisted locally using browser localStorage
- **JSON Configuration**: Game balance and upgrade data stored in external JSON files
- **State Serialization**: Automatic save/load system for seamless gameplay continuation

## UI Architecture
- **Overlay System**: Game UI rendered as HTML/CSS overlay on top of canvas
- **Menu Management**: State-based menu system with smooth transitions
- **Shop System**: Multi-tab interface for upgrades and consumable purchases
- **HUD Components**: Real-time display of lives, score, currencies, and power-up status

## Build System
- **Vite**: Modern build tool for development server and production bundling
- **ES Modules**: Native JavaScript modules with tree shaking support
- **Code Splitting**: Automatic chunking for game, managers, and UI components
- **Development Server**: Hot reload and fast refresh during development

# External Dependencies

## Core Dependencies
- **Vite**: Development server and build tool for modern web development
- **Font Awesome**: Icon library for UI elements and game symbols

## Browser APIs
- **HTML5 Canvas**: 2D rendering context for game graphics
- **Web Audio API**: Audio processing and sound management
- **Local Storage**: Client-side data persistence
- **RequestAnimationFrame**: Smooth animation loop management

## Planned Integrations
- **Analytics Service**: Event tracking and user behavior analysis (endpoint configurable)
- **Ad Networks**: AdMob and Unity Ads integration for monetization
- **Payment Processing**: In-app purchases for premium features and currency packs

## Asset Requirements
- **Audio Files**: Sound effects and background music (referenced but not implemented)
- **Image Assets**: Sprites and textures (currently using procedural graphics)
- **Configuration Data**: JSON files for game balance and upgrade definitions