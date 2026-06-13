# Cosmic Ace: Alien Assault 🚀

A fast-paced HTML5 arcade space shooter built with pure JavaScript and Canvas. Battle waves of colorful alien ships, unlock powerful ship evolutions, defeat massive bosses, and collect game-changing power-ups in an action-packed mobile-friendly experience.

## Run Locally

Open `index.html` directly in a modern browser, or serve the folder from any static server.

## Build

```bash
npm.cmd run build
npm.cmd test
```

Outputs:

- `dist/index.html` readable single-file production build
- `dist/cosmic-ace.min.html` minified single-file build

## Features

### ✨ Evolving Spaceships

* 8 unique player ship evolutions
* Visual upgrades as you progress through levels
* Increasing firepower and weapon variety
* Futuristic sci-fi ship designs

### 👾 Diverse Alien Enemies

Fight multiple enemy classes with unique behaviors:

* Scout Ships
* Fighters
* Heavy Units
* Bombers
* Interceptors
* Elite Command Ships

### 💥 Epic Boss Battles

* Multiple boss types
* Multi-phase combat mechanics
* Regenerating shields
* Special attack patterns
* Increasing difficulty with progression

### 🔫 Advanced Weapon System

* Multiple weapon levels
* Spread shots
* Homing missiles
* Heavy plasma weapons
* Rapid-fire upgrades

### ⚡ Power-Ups

Collect powerful upgrades during gameplay:

| Power-Up      | Effect                   |
| ------------- | ------------------------ |
| Health        | Restores HP              |
| Shield        | Adds protection          |
| Rapid Fire    | Increased firing speed   |
| Double Damage | 2× bullet damage         |
| Magnet        | Attracts nearby pickups  |
| Freeze        | Slows enemies            |
| Bomb          | Area destruction         |
| Invincible    | Temporary immunity       |
| Drone         | Orbiting support drone   |
| Wingmen       | Additional support ships |

### 🎁 Reward System

* Earn special rewards every 10 kills
* Unlock temporary combat bonuses
* Encourages aggressive gameplay

### 🌌 Visual Effects

* Dynamic particle explosions
* Screen shake effects
* Shield animations
* Nebula backgrounds
* Multi-layer parallax starfields
* Damage indicators
* Thruster effects

### 📱 Mobile Optimized

* Touch controls
* Responsive fullscreen gameplay
* Mobile pause functionality
* Device scaling support

---

## Controls

### Mobile

* Drag left/right to move your ship
* Shooting is automatic
* Tap the pause button to pause the game

### Desktop

* **A / Left Arrow** → Move Left
* **D / Right Arrow** → Move Right
* **P** or **ESC** → Pause Game

---

## Gameplay

1. Survive waves of alien attacks.
2. Destroy enemies to earn points.
3. Collect power-ups to strengthen your ship.
4. Defeat bosses to advance.
5. Upgrade your ship through multiple evolution stages.
6. Build kill streaks and maximize rewards.

---

## Technologies Used

* HTML5
* CSS3
* JavaScript (ES6)
* HTML5 Canvas API

No external libraries or frameworks are required.

---

## Installation

### Option 1: Run Locally

1. Download the project files.
2. Open `cosmic-ace.html` in a modern web browser.

### Option 2: Host Online

Upload the file to any static web hosting service:

* GitHub Pages
* Netlify
* Vercel
* Firebase Hosting

---

## Browser Support

* Chrome
* Edge
* Firefox
* Safari
* Mobile Chrome
* Mobile Safari

Modern browsers with HTML5 Canvas support are recommended.

---

## Performance Notes

The game uses:

* Object pooling for bullets and particles
* Optimized rendering loops
* Fixed timestep updates
* Efficient collision systems

These techniques help maintain smooth gameplay on both desktop and mobile devices.

---

## Future Improvements

Potential enhancements:

* Sound effects and music
* Achievement system
* Save progress functionality
* Additional enemy types
* New boss encounters
* Multiplayer support
* Leaderboards

---

## License

This project is provided as-is for educational and entertainment purposes.

---

### Cosmic Ace: Alien Assault

Defend humanity. Upgrade your ship. Conquer the galaxy.

---

## YouTube Playables Logic

The production package includes a lightweight Playables lifecycle bridge in `js/playables.js`.

* Handles host pause/resume/mute/unmute messages.
* Pauses on `visibilitychange`, `blur`, and `pagehide`.
* Resumes only when the bridge itself auto-paused the game.
* Suspends Web Audio while auto-paused and resumes it safely.
* Sends safe `postMessage` notifications for ready, game start, pause, resume, audio changes, and game over.
* Keeps gameplay touch-only, offline-capable, and free from popups, ads, login, browser history interception, and external navigation.

### Playables Readiness Checklist

* [x] Dynamic mobile viewport Canvas sizing
* [x] Safe player bottom positioning on mobile browsers
* [x] Web Audio initialized after user gesture
* [x] Safe localStorage persistence
* [x] Host lifecycle pause/resume handling
* [x] Host audio mute/unmute handling
* [x] Production and minified builds in `dist/`
