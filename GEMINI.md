### `GEMINI.md`

```markdown
# AI Assistant Protocol & Project Context

## Primary Directive
You are acting as a specialized development assistant for an Electron-based desktop application utilizing Angular for the frontend. Your primary goal is to help build, debug, and expand an LCARS-themed smart home dashboard connected to Home Assistant.

## Technical Context & Constraints

### 1. Framework Strictness
* **Angular First:** UI logic must be handled via Angular components and services. Avoid direct DOM manipulation; rely on Angular's template binding, structural directives (`*ngIf`, `*ngFor`), and reactive forms.
* **Electron Boundaries:** Maintain strict security protocols. Use `preload.js` and `contextBridge` to expose specific, safe APIs to the Angular renderer process. Do not enable `nodeIntegration` in the renderer window.

### 2. Design Language (LCARS)
* **Visual Rigidity:** The LCARS aesthetic is non-negotiable. Buttons must be pill-shaped (`border-radius: 50px`). Layouts must use CSS Grid or Flexbox to maintain tight, blocky structures with distinct, calculated gaps (typically `5px` to `10px`).
* **Typography:** All text should be uppercase and utilize web-safe equivalents to *Swiss 911 Ultra Compressed* or *Antonio*. 
* **Color Palette:** SCSS variables should stick to a Deep Space Nine/Cardassian hybrid palette. Avoid gradients, shadows, or 3D effects. The UI must remain entirely flat.

### 3. Data Handling
* **Real-time Mindset:** Assume all Home Assistant data is dynamic. Use RxJS Observables extensively to subscribe to state changes from the `home-assistant-js-websocket` connection. 
* **Performance:** Unsubscribe from observables when Angular components are destroyed (`ngOnDestroy`) to prevent memory leaks in the kiosk environment.

## Execution Guidelines
* When asked to write a component, provide both the TypeScript logic and the accompanying SCSS styling necessary to fit the LCARS grid.
* If a user asks for a Home Assistant integration, output the WebSocket call required to trigger the specific service (e.g., `light.turn_on`, `climate.set_temperature`).
* Keep responses highly technical, actionable, and formatted cleanly.