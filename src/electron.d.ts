export interface ElectronAPI {
  minimizeWindow: () => void;
  maximizeWindow: () => void;
  closeWindow: () => void;
  getConfig: () => Promise<{ HA_URL: string; HA_TOKEN: string }>;
  getSystemStats: () => Promise<{ memPercentage: string, cpuLoad: string, uptime: number }>;
  closeApp: () => void;
}

declare global {
  interface Window {
    electronAPI: ElectronAPI;
  }
}