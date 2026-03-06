import { Component, OnInit, OnDestroy, ChangeDetectorRef } from '@angular/core';
import { HomeAssistantService } from '../../services/home-assistant.service';
import { AudioService } from '../../services/audio.service';
import { Subscription } from 'rxjs';

@Component({
    selector: 'app-tactical-view',
    templateUrl: './tactical-view.component.html',
    styleUrls: ['./tactical-view.component.scss'],
    standalone: false
})
export class TacticalViewComponent implements OnInit, OnDestroy {
  private entitiesSub!: Subscription;

  public cameras: any[] = [];
  public locks: any[] = [];
  
  public activeViewerCam: any = null; 

  // Pinning & Modal Tracking Variables
  public entityToPin: any = null;
  public entityIsPinned: boolean = false;
  private pressTimer: any;
  public isLongPress: boolean = false;

  constructor(
    private haService: HomeAssistantService,
    private audioService: AudioService,
    private cdr: ChangeDetectorRef // CRITICAL: Forces Angular to draw the modal
  ) {}

  ngOnInit(): void {
    this.audioService.playAmbientHum();

    this.entitiesSub = this.haService.entities$.subscribe(entities => {
      if (!entities) return;
      this.locks = this.haService.getEntitiesByDomain('lock');

      this.cameras = this.haService.getEntitiesByDomain('camera').map(cam => {
        let picUrl = cam.attributes.entity_picture;
        
        if (picUrl && picUrl.startsWith('/')) {
          const snapshotUrl = this.haService.haBaseUrl + picUrl;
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
      
      this.cdr.detectChanges();
    });
  }

  // --- UNIFIED POINTER LOGIC ---

  onContextMenu(event: MouseEvent, entity: any): void {
    event.preventDefault(); 
    this.openAssignmentModal(entity);
  }

  onPointerDown(event: PointerEvent, entity: any): void {
    if (event.button === 2) return; // Ignore right-clicks

    this.isLongPress = false;
    this.pressTimer = setTimeout(() => {
      this.isLongPress = true;
      this.openAssignmentModal(entity);
    }, 600);
  }

  onPointerUp(): void {
    if (this.pressTimer) {
      clearTimeout(this.pressTimer);
      this.pressTimer = null;
    }
  }

  // --- MODAL CONTROLS ---

  openAssignmentModal(entity: any): void {
    this.audioService.playChirp();
    this.entityToPin = entity;
    this.entityIsPinned = this.haService.isPinned(entity.entity_id);
    this.cdr.detectChanges(); // Display the modal
  }

  closePinModal(): void {
    this.audioService.playChirp();
    this.entityToPin = null;
    this.cdr.detectChanges(); // Hide the modal
  }

  togglePin(): void {
    this.audioService.playChirp();
    this.haService.togglePinEntity(this.entityToPin.entity_id);
    this.closePinModal();
  }

  // --- STANDARD TAP ACTIONS ---

  openViewer(cam: any): void {
    // If we just held the camera for the assignment modal, don't open the live feed!
    if (this.isLongPress) {
      this.isLongPress = false;
      return; 
    }

    if (!cam.attributes.entity_picture) return; 
    this.audioService.playAction();
    this.activeViewerCam = cam;
  }

  closeViewer(): void {
    this.audioService.playChirp();
    this.activeViewerCam = null;
  }

  toggleLock(entityId: string, currentState: string): void {
    // Prevent toggling the lock if we just pinned it!
    if (this.isLongPress) {
      this.isLongPress = false;
      return; 
    }

    this.audioService.playAction();
    const service = currentState === 'locked' ? 'unlock' : 'lock';
    this.haService.executeCommand('lock', service, entityId);
  }

  ngOnDestroy(): void {
    this.audioService.stopAmbientHum();
    if (this.entitiesSub) {
      this.entitiesSub.unsubscribe();
    }
  }

  // Tells Angular not to destroy the DOM elements when HA sends data updates!
  trackByEntityId(index: number, entity: any): string {
    return entity.entity_id;
  }
}
