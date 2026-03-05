import { Component, OnInit, OnDestroy, ChangeDetectorRef } from '@angular/core';
import { HomeAssistantService } from '../../services/home-assistant.service';
import { AudioService } from '../../services/audio.service';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-command-view',
  templateUrl: './command-view.component.html',
  styleUrls: ['./command-view.component.scss']
})
export class CommandViewComponent implements OnInit, OnDestroy {
  private subs: Subscription = new Subscription();
  public pinnedItems: any[] = []; 

  // NEW: Modal Variables
  public entityToPin: any = null;
  
  // NEW: Pointer Timing Variables
  private pressTimer: any;
  public isLongPress: boolean = false;

  constructor(
    private haService: HomeAssistantService,
    private audioService: AudioService,
    private cdr: ChangeDetectorRef // CRITICAL: Forces Angular to draw the modal
  ) {}

  ngOnInit(): void {
    this.subs.add(this.haService.entities$.subscribe(entities => {
      if (entities) {
        this.updatePinnedDisplay(entities);
        this.cdr.detectChanges(); // Ensure the grid paints cleanly
      }
    }));

    this.subs.add(this.haService.pinnedEntities$.subscribe(() => {
      const entities = this.haService.entities$.getValue();
      if (entities) {
        this.updatePinnedDisplay(entities);
        this.cdr.detectChanges(); // Ensure the grid paints cleanly
      }
    }));
  }

  updatePinnedDisplay(entities: any): void {
    const pinnedIds = this.haService.pinnedEntities$.getValue();
    
    this.pinnedItems = pinnedIds.map(id => {
      const ent = entities[id];
      if (!ent) return null;

      if (id.startsWith('camera.')) {
        let picUrl = ent.attributes.entity_picture;
        const streamUrl = picUrl?.startsWith('/') 
          ? this.haService.haBaseUrl + picUrl.replace('/api/camera_proxy/', '/api/camera_proxy_stream/') 
          : picUrl;
        return { ...ent, live_stream_url: streamUrl };
      }
      return ent;
    }).filter(e => e !== null);
  }

  // --- NEW: THE UNIFIED POINTER LOGIC ---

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

  // --- NEW: MODAL CONTROLS ---

  openAssignmentModal(entity: any): void {
    this.audioService.playChirp();
    this.entityToPin = entity;
    this.cdr.detectChanges(); // Display the modal
  }

  closePinModal(): void {
    this.audioService.playChirp();
    this.entityToPin = null;
    this.cdr.detectChanges(); // Hide the modal
  }

  togglePin(): void {
    this.audioService.playChirp();
    // Toggling a pinned entity inherently removes it!
    this.haService.togglePinEntity(this.entityToPin.entity_id);
    this.closePinModal();
  }

  // --- STANDARD TAP ACTION ---
  
  executeAction(entity: any): void {
    // Prevent light toggling if we just completed a long-press
    if (this.isLongPress) {
      this.isLongPress = false;
      return; 
    }

    this.audioService.playAction(); // CHANGED FROM playChirp()
    const domain = entity.entity_id.split('.')[0];
    
    if (domain === 'camera') return; 
    
    let service = 'turn_on';
    if (entity.state === 'on') service = 'turn_off';
    if (domain === 'lock') service = entity.state === 'locked' ? 'unlock' : 'lock';

    this.haService.executeCommand(domain, service, entity.entity_id);
  }

  ngOnDestroy(): void {
    this.subs.unsubscribe();
  }
}