import { Component, OnInit, OnDestroy } from '@angular/core';
import { HomeAssistantService } from '../../services/home-assistant.service';
import { AudioService } from '../../services/audio.service';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-sector-view',
  templateUrl: './sector-view.component.html',
  styleUrls: ['./sector-view.component.scss']
})
export class SectorViewComponent implements OnInit, OnDestroy {
  private subs: Subscription = new Subscription();
  
  public areas: any[] = [];
  public activeArea: any = null;
  public activeEntities: any[] = [];

  public entityToPin: any = null;
  public entityIsPinned: boolean = false;

  constructor(
    private haService: HomeAssistantService,
    private audioService: AudioService
  ) {}

  ngOnInit(): void {
    this.subs.add(this.haService.areas$.subscribe(areas => {
      this.areas = areas;
    }));

    // Re-evaluate the active area when the live entity state updates
    this.subs.add(this.haService.entities$.subscribe(() => {
      if (this.activeArea) this.loadSector(this.activeArea);
    }));
  }

  // Intercept long-press/right-click
  onContextMenu(event: MouseEvent, entity: any): void {
    event.preventDefault(); // Stop the default browser context menu from appearing
    this.audioService.playChirp();
    this.entityToPin = entity;
    this.entityIsPinned = this.haService.isPinned(entity.entity_id);
  }

  closePinModal(): void {
    this.audioService.playChirp();
    this.entityToPin = null;
  }

  togglePin(): void {
    this.audioService.playChirp();
    this.haService.togglePinEntity(this.entityToPin.entity_id);
    this.closePinModal();
  }

  // NEW: Only chirp when physically clicked by the user
  onSectorClick(area: any): void {
    this.audioService.playChirp();
    this.activeArea = area;
    this.loadSector(area);
  }

  // UPDATED: Silent data reload, now checking Device relationships
  loadSector(area: any): void {
    this.activeArea = area;
    
    const entityRegistry = this.haService.entityRegistry$.getValue();
    const deviceRegistry = this.haService.deviceRegistry$.getValue();

    // 1. Find all physical Devices assigned to this Area
    const areaDeviceIds = new Set(
      deviceRegistry
        .filter((device: any) => device.area_id === area.area_id)
        .map((device: any) => device.id)
    );

    // 2. Find Entities directly in the Area OR belonging to a Device in the Area
    const areaEntityIds = entityRegistry
      .filter((regEntity: any) => {
        return regEntity.area_id === area.area_id || 
               (regEntity.device_id && areaDeviceIds.has(regEntity.device_id));
      })
      .map((regEntity: any) => regEntity.entity_id);

    // 3. Map to live states
    const liveStates = this.haService.entities$.getValue();
    if (liveStates) {
      this.activeEntities = areaEntityIds
        .map(id => liveStates[id])
        .filter(state => state !== undefined);
    }
  }

  executeAction(entity: any): void {
    this.audioService.playChirp();
    const domain = entity.entity_id.split('.')[0];
    
    // Auto-determine a simple toggle based on domain
    let service = 'turn_on';
    if (entity.state === 'on') service = 'turn_off';
    if (domain === 'lock') service = entity.state === 'locked' ? 'unlock' : 'lock';

    this.haService.executeCommand(domain, service, entity.entity_id);
  }

  ngOnDestroy(): void {
    this.subs.unsubscribe();
  }
}
