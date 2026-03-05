import { Component, OnInit } from '@angular/core';
import { HomeAssistantService } from './services/home-assistant.service';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss']
})
export class AppComponent implements OnInit {
  
  constructor(private haService: HomeAssistantService) {
    // Global error listener to catch initialization failures
    window.onerror = (msg, url, line, col, error) => {
      console.error('LCARS FATAL ERROR:', msg, '\nAt:', url, 'line:', line);
      alert('SYSTEM HALT: ' + msg);
      return false;
    };
  }

  async ngOnInit(): Promise<void> {
    console.log('LCARS: Initializing Systems...');
    try {
      // 1. Check if we are running inside the Electron Desktop App
      if (window.electronAPI && window.electronAPI.getConfig) {
        console.log('LCARS: Electron Environment Detected.');
        const config = await window.electronAPI.getConfig();
        if (config.HA_URL && config.HA_TOKEN) {
          this.haService.connect(config.HA_URL, config.HA_TOKEN);
        } else {
          console.error('LCARS: Core configuration missing from .env file.');
        }
      } 
      // 2. Fallback: We are running in a standard Web Browser
      else {
        console.warn('LCARS: Running in Web Mode. Electron Bridge not found.');
        
        let webUrl = localStorage.getItem('LCARS_WEB_URL');
        let webToken = localStorage.getItem('LCARS_WEB_TOKEN');

        // If this is the first time loading the site, ask for credentials
        if (!webUrl || !webToken) {
          webUrl = prompt('LCARS INITIALIZATION: Enter Home Assistant URL (e.g., http://192.168.1.XX:8123)');
          webToken = prompt('LCARS INITIALIZATION: Enter Long-Lived Access Token');
          
          if (webUrl && webToken) {
            localStorage.setItem('LCARS_WEB_URL', webUrl);
            localStorage.setItem('LCARS_WEB_TOKEN', webToken);
          }
        }

        if (webUrl && webToken) {
          this.haService.connect(webUrl, webToken);
        } else {
          console.error('LCARS: Web Initialization aborted. Missing credentials.');
        }
      }
    } catch (error) {
      console.error('LCARS Mainframe: Bridge communication failure.', error);
    }
  }
}
