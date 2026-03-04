import { Component, OnInit, OnDestroy } from '@angular/core';
import { Subscription } from 'rxjs';
import { HomeAssistantService } from '../../services/home-assistant.service';
import { AudioService } from '../../services/audio.service';

@Component({
  selector: 'app-tactical-view',
  templateUrl: './tactical-view.component.html',
  styleUrls: ['./tactical-view.component.scss']
})
export class TacticalViewComponent implements OnInit, OnDestroy {
  private entitiesSub!: Subscription;
  
  // Example Home Assistant entities
  public airlockEntityId = 'lock.front_door';
  public airlockState: string = 'unavailable';

  // For camera streams, HA provides a picture entity URL that refreshes
  public promenadeCamUrl: string = '';

  constructor(
    private haService: HomeAssistantService,
    private audioService: AudioService
  ) {}

  ngOnInit(): void {
    // Background ambient hum for tactical focus
    this.audioService.playAmbientHum();

    this.entitiesSub = this.haService.entities$.subscribe(entities => {
      if (!entities) return;

      if (entities[this.airlockEntityId]) {
        this.airlockState = entities[this.airlockEntityId].state;
      }

      // HA camera entities often expose an entity_picture attribute
      if (entities['camera.promenade']) {
        const entityPic = entities['camera.promenade'].attributes['entity_picture'];
        // Ensure you prepend your HA base URL to this relative path in production
        this.promenadeCamUrl = entityPic ? entityPic : ''; 
      }
    });
  }

  toggleAirlock(): void {
    if (this.airlockState === 'unavailable') {
      this.audioService.playError();
      return;
    }
    
    this.audioService.playChirp();
    
    // HA lock domain uses 'lock' and 'unlock' services
    const service = this.airlockState === 'locked' ? 'unlock' : 'lock';
    this.haService.executeCommand('lock', service, this.airlockEntityId);
  }

  ngOnDestroy(): void {
    if (this.entitiesSub) {
      this.entitiesSub.unsubscribe();
    }
  }
}