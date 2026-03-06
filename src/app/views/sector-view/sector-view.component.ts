import { Component, OnInit, OnDestroy, ChangeDetectorRef } from '@angular/core';
import { HomeAssistantService } from '../../services/home-assistant.service';
import { AudioService } from '../../services/audio.service';
import { Subscription } from 'rxjs';

@Component({
    selector: 'app-sector-view',
    templateUrl: './sector-view.component.html',
    styleUrls: ['./sector-view.component.scss'],
    standalone: false
})
export class SectorViewComponent implements OnInit, OnDestroy {
  private subs: Subscription = new Subscription();
  
  public areas: any[] = [];
  public activeArea: any = null;
  public activeEntities: any[] = [];

  // Modal Variables
  public entityToPin: any = null;
  public entityIsPinned: boolean = false;

  // Pointer Timing Variables
  private pressTimer: any;
  public isLongPress: boolean = false;

  constructor(
    private haService: HomeAssistantService,
    private audioService: AudioService,
    private cdr: ChangeDetectorRef // CRITICAL: Forces Angular to draw the modal
  ) {}

  ngOnInit(): void {
    this.subs.add(this.haService.areas$.subscribe(areas => {
      this.areas = areas;
      this.cdr.detectChanges();
    }));

    this.subs.add(this.haService.entities$.subscribe(() => {
      if (this.activeArea) {
        this.loadSector(this.activeArea);
        this.cdr.detectChanges();
      }
    }));
  }

  // --- 1. INSTANT RIGHT-CLICK (MOUSE) ---
  onContextMenu(event: MouseEvent, entity: any): void {
    event.preventDefault(); // Stop standard Windows browser menu
    this.openAssignmentModal(entity);
  }

  // --- 2. 600ms LEFT-CLICK / TOUCH HOLD ---
  onPointerDown(event: PointerEvent, entity: any): void {
    // Ignore right clicks here (button 2) so it doesn't double-fire with contextmenu
    if (event.button === 2) return;

    this.isLongPress = false;

    this.pressTimer = setTimeout(() => {
      this.isLongPress = true;
      this.openAssignmentModal(entity);
    }, 600);
  }

  onPointerUp(): void {
    // If you let go before 600ms, cancel the timer (normal tap)
    if (this.pressTimer) {
      clearTimeout(this.pressTimer);
      this.pressTimer = null;
    }
  }

  // --- MODAL CONTROLLER ---
  openAssignmentModal(entity: any): void {
    this.audioService.playChirp();
    this.entityToPin = entity;
    this.entityIsPinned = this.haService.isPinned(entity.entity_id);
    
    this.cdr.detectChanges(); // MAGIC BULLET: Tells Windows/Angular to display the modal NOW
  }

  closePinModal(): void {
    this.audioService.playChirp();
    this.entityToPin = null;
    this.cdr.detectChanges();
  }

  togglePin(): void {
    this.audioService.playChirp();
    this.haService.togglePinEntity(this.entityToPin.entity_id);
    this.closePinModal();
  }

  // --- STANDARD TAP ACTION ---
  executeAction(entity: any): void {
    // If we just finished holding the button for the modal, DO NOT toggle the light!
    if (this.isLongPress) {
      this.isLongPress = false; // Reset for next time
      return; 
    }

    this.audioService.playAction(); // CHANGED FROM playChirp()
    const domain = entity.entity_id.split('.')[0];
    
    let service = 'turn_on';
    if (entity.state === 'on') service = 'turn_off';
    if (domain === 'lock') service = entity.state === 'locked' ? 'unlock' : 'lock';

    this.haService.executeCommand(domain, service, entity.entity_id);
  }

  // ... keep onSectorClick, loadSector, and ngOnDestroy exactly the same ...
  onSectorClick(area: any): void {
    this.audioService.playChirp();
    this.activeArea = area;
    this.loadSector(area);
  }

  loadSector(area: any): void {
    this.activeArea = area;
    const entityRegistry = this.haService.entityRegistry$.getValue();
    const deviceRegistry = this.haService.deviceRegistry$.getValue();

    const areaDeviceIds = new Set(
      deviceRegistry.filter((device: any) => device.area_id === area.area_id).map((device: any) => device.id)
    );

    const areaEntityIds = entityRegistry.filter((regEntity: any) => {
        return regEntity.area_id === area.area_id || (regEntity.device_id && areaDeviceIds.has(regEntity.device_id));
      }).map((regEntity: any) => regEntity.entity_id);

    const liveStates = this.haService.entities$.getValue();
    if (liveStates) {
      this.activeEntities = areaEntityIds.map(id => liveStates[id]).filter(state => state !== undefined);
    }
  }

  ngOnDestroy(): void {
    this.subs.unsubscribe();
  }
}