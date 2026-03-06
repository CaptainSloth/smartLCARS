<p align="center">
  <img src="https://github.com/CaptainSloth/smartLCARS/blob/master/src/assets/smartlcars-logo.svg?raw=true" alt="smartLCARS Icon" width="256" />
</p>

<h1 align="center">smartLCARS</h1>

<p align="center">
  **smartLCARS** is a platform-agnostic, Star Trek-themed (LCARS) dashboard for Home Assistant. Built with Angular and Electron, it provides a high-fidelity interface for monitoring and controlling your smart home with an authentic 24th-century aesthetic.
</p>




## 🚀 Key Features

-   **Modular "Main Operations" Dashboard:** Fully customizable command center where you can pin your most important devices and camera feeds.
-   **Dynamic Auto-Discovery:** Automatically generates navigation tabs and control grids based on your Home Assistant domains (Lights, Locks, Climate, Cameras, etc.).
-   **Tactical & Security:** Real-time camera monitoring with a "Main Viewer" modal for expanded live streams (MJPEG).
-   **Environmental Control:** Integrated climate and meteorological scanner (weather) data.
-   **Deck Sectors:** Filter and control devices by their Home Assistant Area.
-   **System Engineering:** Live telemetry bridge for local CPU load, memory usage, and system uptime (Electron mode).
-   **Authentic LCARS UX:** Flat UI design, DS9/Cardassian hybrid palette, uppercase typography, and iconic sound effects (chirps, alerts, ambient ship hum).
-   **Platform Agnostic:** Runs as a standalone Desktop App (Electron) or a standard Web Application.
-   **Touch Optimized:** Includes a built-in virtual keyboard for easy credential entry on wall-mounted tablets.

---

## 🛠️ Tech Stack

-   **Frontend:** Angular 15+, SCSS (CSS Grid & Flexbox)
-   **Desktop Wrapper:** Electron
-   **Data Link:** `home-assistant-js-websocket`
-   **Persistence:** Browser `localStorage` for UI state and pinning.

---

## 🏁 Getting Started

### Prerequisites

-   **Node.js:** v18 or newer.
-   **Home Assistant:** A running instance with a Long-Lived Access Token.

### Installation

1.  Clone the repository:
    ```bash
    git clone https://github.com/your-username/smartLCARS.git
    cd smartLCARS
    ```
2.  Install dependencies:
    ```bash
    npm install
    ```
3.  Configure Environment (Desktop Mode only):
    Create a `.env` file in the root directory:
    ```env
    HA_URL=ws://YOUR_HA_IP:8123/api/websocket
    HA_TOKEN=YOUR_LONG_LIVED_ACCESS_TOKEN
    ```

### Running the App

**Development Mode (Electron + Angular Live Reload):**
```bash
npm run start
```

**Web Mode (Standard Browser):**
Run `ng serve` and open `http://localhost:4200`. You will be prompted for credentials on first load.

---

## 📦 Building for Production

### Desktop (Windows/macOS/Linux)
Compiles the Angular source and packages it into a native executable inside the `release/` folder.
```bash
npm run build:desktop
```

### Web (Standard Deployment)
Generates static files in `dist/temp-angular-app/` ready for hosting on Nginx, Apache, or Home Assistant's local web folder.
```bash
npm run build:web
```

---

## 🎮 Interface Controls

-   **Standard Click:** Execute primary action (Toggle light, open camera).
-   **Right-Click / Long-Press (Sectors View):** Opens the **"System Assignment"** modal to pin/unpin a device to Main Operations.
-   **Right-Click / Long-Press (Command View):** Directly unpins a system from the grid.
-   **Top Bar:** Drag anywhere on the top title bar to move the Electron window.

---

## ⚠️ Security Protocols

-   **Electron Sandbox:** Enabled for maximum security.
-   **Context Isolation:** Strict separation between the Electron main process and the Angular renderer.
-   **Credential Safety:** Secrets are stored in `.env` (Desktop) or `localStorage` (Web) and are never hardcoded into the source.

---

## 📜 License

This project is intended for personal use and smart home enthusiasts. All LCARS designs are inspired by the *Star Trek* franchise.
