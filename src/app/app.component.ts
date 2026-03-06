import { Component, OnInit } from '@angular/core';
import { HomeAssistantService } from './services/home-assistant.service';

@Component({
    selector: 'app-root',
    templateUrl: './app.component.html',
    styleUrls: ['./app.component.scss'],
    standalone: false
})
export class AppComponent implements OnInit {
  public connectionStatus: 'connected' | 'disconnected' | 'connecting' = 'disconnected';

  constructor(public haService: HomeAssistantService) {}

  ngOnInit(): void {
    // Listen to the live status
    this.haService.connectionStatus$.subscribe(status => {
      this.connectionStatus = status;
    });

    this.attemptConnection();
  }

  async attemptConnection(): Promise<void> {
    // Guard against Angular Server-Side Rendering crashes
    if (typeof window === 'undefined' || typeof localStorage === 'undefined') {
      return; 
    }

    try {
      if (window.electronAPI && window.electronAPI.getConfig) {
        const config = await window.electronAPI.getConfig();
        if (config.HA_URL && config.HA_TOKEN) {
          this.haService.connect(config.HA_URL, config.HA_TOKEN);
          return;
        }
      } 
      
      // Web Fallback: Try to connect quietly if credentials exist in memory
      const webUrl = localStorage.getItem('LCARS_WEB_URL');
      const webToken = localStorage.getItem('LCARS_WEB_TOKEN');
      if (webUrl && webToken) {
        this.haService.connect(webUrl, webToken);
      }
    } catch (error) {
      console.warn('LCARS: No automatic connection available.');
    }
  }
}
