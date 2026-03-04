export interface ElectronAPI {
  minimizeWindow: () => void;
  maximizeWindow: () => void;
  closeWindow: () => void;
  getConfig: () => Promise<{ HA_URL: string; HA_TOKEN: string }>;
}

declare global {
  interface Window {
    electronAPI: ElectronAPI;
  }
}