import { Component, OnInit, OnDestroy } from '@angular/core';
import { HomeAssistantService } from '../../services/home-assistant.service';
import { AudioService } from '../../services/audio.service';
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

  constructor(
  private haService: HomeAssistantService,
  private audioService: AudioService // Inject the new service
) {}

toggleLight(): void {
  if (this.mainLightState === 'unavailable') {
    this.audioService.playError(); // Play error sound if unavailable
    return;
  }
  
  this.audioService.playChirp(); // Play standard chirp on valid interaction
  
  const service = this.mainLightState === 'on' ? 'turn_off' : 'turn_on';
  this.haService.executeCommand('light', service, this.mainLightEntityId);
}

  ngOnInit(): void {
    // Subscribe to real-time state changes from the WebSocket connection
    this.entitiesSub = this.haService.entities$.subscribe(entities => {
      if (entities && entities[this.mainLightEntityId]) {
        this.mainLightState = entities[this.mainLightEntityId].state;
      }
    });
  }

  ngOnDestroy(): void {
    // Performance: Prevent memory leaks by unsubscribing when the view is destroyed
    if (this.entitiesSub) {
      this.entitiesSub.unsubscribe();
    }
  }
}