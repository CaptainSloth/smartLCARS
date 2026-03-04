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
  
  public cameras: any[] = [];
  public locks: any[] = [];

  constructor(
    private haService: HomeAssistantService,
    public audioService: AudioService
  ) {}

  ngOnInit(): void {
    this.audioService.playAmbientHum();

    this.entitiesSub = this.haService.entities$.subscribe(entities => {
      if (!entities) return;
      
      this.locks = this.haService.getEntitiesByDomain('lock');

      // FIX: Map the cameras and inject the Base URL into relative image paths
      this.cameras = this.haService.getEntitiesByDomain('camera').map(cam => {
        let picUrl = cam.attributes.entity_picture;
        if (picUrl && picUrl.startsWith('/')) {
          return { ...cam, custom_picture_url: this.haService.haBaseUrl + picUrl };
        }
        return { ...cam, custom_picture_url: picUrl };
      });
    });
  }

  toggleLock(entityId: string, currentState: string): void {
    this.audioService.playChirp();
    const service = currentState === 'locked' ? 'unlock' : 'lock';
    this.haService.executeCommand('lock', service, entityId);
  }

  ngOnDestroy(): void {
    this.audioService.stopAmbientHum();
    if (this.entitiesSub) {
      this.entitiesSub.unsubscribe();
    }
  }
}
