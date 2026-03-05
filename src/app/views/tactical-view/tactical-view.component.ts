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
  
  // Track the currently expanded camera feed
  public activeViewerCam: any = null; 

  constructor(
    private haService: HomeAssistantService,
    public audioService: AudioService
  ) {}

  ngOnInit(): void {
    this.audioService.playAmbientHum();

    this.entitiesSub = this.haService.entities$.subscribe(entities => {
      if (!entities) return;
      
      this.locks = this.haService.getEntitiesByDomain('lock');

      // Map cameras with both a static snapshot and a live video stream
      this.cameras = this.haService.getEntitiesByDomain('camera').map(cam => {
        let picUrl = cam.attributes.entity_picture;
        
        if (picUrl && picUrl.startsWith('/')) {
          const snapshotUrl = this.haService.haBaseUrl + picUrl;
          
          // Home Assistant's native MJPEG stream endpoint
          const liveStreamUrl = snapshotUrl.replace('/api/camera_proxy/', '/api/camera_proxy_stream/');
          
          return { 
            ...cam, 
            custom_picture_url: snapshotUrl, 
            live_stream_url: liveStreamUrl 
          };
        }
        
        return { 
          ...cam, 
          custom_picture_url: picUrl,
          live_stream_url: picUrl 
        };
      });
    });
  }

  // Open the full-screen viewer
  openViewer(cam: any): void {
    if (!cam.attributes.entity_picture) return; // Don't open if there's no signal
    this.audioService.playAction(); // CHANGED FROM playChirp()
    this.activeViewerCam = cam;
  }

  // Close the full-screen viewer
  closeViewer(): void {
    this.audioService.playChirp(); // Keep as standard chirp for closing
    this.activeViewerCam = null;
  }

  toggleLock(entityId: string, currentState: string): void {
    this.audioService.playAction(); // CHANGED FROM playChirp()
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
