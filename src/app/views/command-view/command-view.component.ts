import { Component, OnInit, OnDestroy } from '@angular/core';
import { HomeAssistantService } from '../../services/home-assistant.service';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-command-view',
  templateUrl: './command-view.component.html',
  styleUrls: ['./command-view.component.scss']
})
export class CommandViewComponent implements OnInit, OnDestroy {
  private entitiesSub!: Subscription;
  
  // Replace this with a real entity ID from your Home Assistant instance
  public mainLightEntityId = 'light.main_room'; 
  public mainLightState: string = 'unavailable';

  constructor(private haService: HomeAssistantService) {}

  ngOnInit(): void {
    // Subscribe to real-time state changes from the WebSocket connection
    this.entitiesSub = this.haService.entities$.subscribe(entities => {
      if (entities && entities[this.mainLightEntityId]) {
        this.mainLightState = entities[this.mainLightEntityId].state;
      }
    });
  }

  toggleLight(): void {
    if (this.mainLightState === 'unavailable') return;
    
    // Determine the correct service call based on the current state
    const service = this.mainLightState === 'on' ? 'turn_off' : 'turn_on';
    
    // Execute the command via the HomeAssistantService
    this.haService.executeCommand('light', service, this.mainLightEntityId);
  }

  ngOnDestroy(): void {
    // Performance: Prevent memory leaks by unsubscribing when the view is destroyed
    if (this.entitiesSub) {
      this.entitiesSub.unsubscribe();
    }
  }
}