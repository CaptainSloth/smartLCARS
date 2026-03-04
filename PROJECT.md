# Project Overview: LCARS Home Assistant Interface

## The Vision
A desktop-native, interactive smart home dashboard styled entirely within the strict design language of an LCARS (Library Computer Access/Retrieval System) interface. The application will connect directly to a local Home Assistant instance to provide real-time control and telemetry for smart devices, cameras, and environmental controls. 

The visual design will lean heavily into the slightly darker, high-contrast aesthetic seen on Deep Space Nine—utilizing rich purples, burnt oranges, and deep tans against a pure black background.

## Technology Stack

| Layer | Technology | Purpose |
| :--- | :--- | :--- |
| **Container** | Electron | Desktop wrapper, full-screen kiosk capabilities, and local system integrations. |
| **Frontend** | Angular | Component architecture, state management, and view routing. |
| **Styling** | SCSS / CSS Grid | Strict grid layouts, flat colors, and rounded SVG/CSS elements. |
| **Data Layer** | `home-assistant-js-websocket` | Real-time, bidirectional connection to the Home Assistant instance. |

## Application Views (Terminals)

* **Command / Main Operations:** High-level overview of the home. Quick toggles for primary lights, current weather, and active media playback.
* **Environmental Control:** Granular control over thermostats, individual room temperatures, and humidity sensors. 
* **Tactical / Security:** Live camera feeds, smart lock statuses, and door/window sensor telemetry.
* **Engineering:** Network statistics, server uptime, and device battery levels.

## Home Assistant Integration Strategy

The app requires real-time updates. Polling via REST is insufficient; a persistent WebSocket connection is required.

**Example Authentication Flow (Angular Service):**

```typescript
import { Injectable } from '@angular/core';
import {
  createConnection,
  createLongLivedTokenAuth,
  subscribeEntities,
  Connection
} from 'home-assistant-js-websocket';
import { BehaviorSubject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class HomeAssistantService {
  private connection: Connection | null = null;
  public entities$ = new BehaviorSubject<any>({});

  async connect(url: string, token: string) {
    try {
      const auth = createLongLivedTokenAuth(url, token);
      this.connection = await createConnection({ auth });
      
      // Subscribe to real-time state changes
      subscribeEntities(this.connection, (entities) => {
        this.entities$.next(entities);
      });
      console.log('LCARS Mainframe Connected to HA.');
    } catch (err) {
      console.error('Connection failed.', err);
    }
  }
}
```

## Development Phases
* **Foundation:** Scaffold the Electron wrapper and initialize the Angular workspace. Set up IPC (Inter-Process Communication) if needed for window controls.

* **LCARS Component Library:** Build reusable Angular components for the visual elements (the "Elbow," pill buttons, segmented bars, and sweeping frames).

* **Data Wiring:** Implement the HomeAssistantService and bind entity states to the UI components.

* **Audio/Visual Polish:** Add HTML5 audio triggers for LCARS button chirps and error states.

## How to use this in your Angular Components:
When you build your classic LCARS "Command" view, you can trigger these functions directly from your component logic:

```typescript

import { Component } from '@angular/core';

@Component({
  selector: 'app-lcars-header',
  template: `
    <div class="lcars-elbow">
      <div class="lcars-bar">
        <button class="lcars-btn bg-cardassian-orange" (click)="minimize()">MIN</button>
        <button class="lcars-btn bg-ds9-red" (click)="close()">EXIT</button>
      </div>
    </div>
  `
})
export class LcarsHeaderComponent {
  minimize() {
    window.electronAPI.minimizeWindow();
  }

  close() {
    window.electronAPI.closeWindow();
  }
}
```