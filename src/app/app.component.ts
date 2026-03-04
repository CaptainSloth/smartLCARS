import { Component, OnInit } from '@angular/core';
import { HomeAssistantService } from './services/home-assistant.service';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss']
})
export class AppComponent implements OnInit {
  
  constructor(private haService: HomeAssistantService) {}

  async ngOnInit(): Promise<void> {
    try {
      // Safely request credentials from the Node.js backend
      const config = await window.electronAPI.getConfig();
      
      if (config.HA_URL && config.HA_TOKEN) {
        this.haService.connect(config.HA_URL, config.HA_TOKEN);
      } else {
        console.error('LCARS Mainframe: Core configuration missing from .env file.');
      }
    } catch (error) {
      console.error('LCARS Mainframe: Bridge communication failure.', error);
    }
  }
}