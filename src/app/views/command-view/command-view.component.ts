import { Component, OnInit, OnDestroy, ChangeDetectorRef } from '@angular/core';
import { HomeAssistantService } from '../../services/home-assistant.service';
import { AudioService } from '../../services/audio.service';
import { Subscription } from 'rxjs';

@Component({
    selector: 'app-command-view',
    templateUrl: './command-view.component.html',
    styleUrls: ['./command-view.component.scss'],
    standalone: false
})
export class CommandViewComponent implements OnInit, OnDestroy {
  private subs: Subscription = new Subscription();
  public pinnedItems: any[] = []; 
  
  // --- REARRANGE PROTOCOL VARIABLES ---
  public isEditMode: boolean = false;
  public pendingItems: any[] = []; 
  public selectedEntityId: string | null = null;
  public draggedIndex: number = -1;

  private pressTimer: any;
  public isLongPress: boolean = false;

  constructor(
    private haService: HomeAssistantService,
    private audioService: AudioService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.subs.add(this.haService.entities$.subscribe(entities => {
      if (entities) {
        this.updatePinnedDisplay(entities);
        this.cdr.detectChanges(); 
      }
    }));

    this.subs.add(this.haService.pinnedEntities$.subscribe(() => {
      const entities = this.haService.entities$.getValue();
      if (entities) {
        this.updatePinnedDisplay(entities);
        this.cdr.detectChanges(); 
      }
    }));
  }

  updatePinnedDisplay(entities: any): void {
    // Only update live stats if we aren't actively reordering the array!
    if (this.isEditMode) return; 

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

  // --- DRAG & DROP LOGIC ---

  onDragStart(event: DragEvent, index: number): void {
    if (!this.isEditMode) {
      event.preventDefault();
      return;
    }
    this.draggedIndex = index;
    if (event.dataTransfer) {
      event.dataTransfer.effectAllowed = 'move';
      event.dataTransfer.setData('text/plain', index.toString());
    }
  }

  onDragOver(event: DragEvent, index: number): void {
    if (!this.isEditMode) return;
    event.preventDefault(); // CRITICAL: Allows HTML5 Drop

    if (this.draggedIndex === -1 || this.draggedIndex === index) return;

    // Hot-swaps the array instantly for live feedback!
    const draggedItem = this.pendingItems[this.draggedIndex];
    this.pendingItems.splice(this.draggedIndex, 1);
    this.pendingItems.splice(index, 0, draggedItem);
    
    this.draggedIndex = index;
  }

  onDrop(event: DragEvent): void {
    if (!this.isEditMode) return;
    event.preventDefault();
    this.draggedIndex = -1;
  }

  // --- EDIT MODE CONTROLS ---

  enterEditMode(entity: any): void {
    this.audioService.playChirp();
    this.isEditMode = true;
    this.pendingItems = [...this.pinnedItems];
    this.selectedEntityId = entity.entity_id;
    this.cdr.detectChanges();
  }

  selectForEdit(entity: any): void {
    this.audioService.playChirp();
    this.selectedEntityId = entity.entity_id;
  }

  removeSelected(): void {
    if (!this.selectedEntityId) return;
    this.audioService.playAction();
    this.pendingItems = this.pendingItems.filter(e => e.entity_id !== this.selectedEntityId);
    this.selectedEntityId = null;
  }

  cancelEdits(): void {
    this.audioService.playChirp();
    this.isEditMode = false;
    this.pendingItems = [];
    this.selectedEntityId = null;
    this.updatePinnedDisplay(this.haService.entities$.getValue());
  }

  acceptEdits(): void {
    const newOrderIds = this.pendingItems.map(e => e.entity_id);
    this.haService.updatePinnedEntities(newOrderIds);
    this.isEditMode = false;
    this.pendingItems = [];
    this.selectedEntityId = null;
  }

  // --- UNIFIED POINTERS ---

  onContextMenu(event: MouseEvent, entity: any): void {
    event.preventDefault(); 
    if (!this.isEditMode) this.enterEditMode(entity);
  }

  onPointerDown(event: PointerEvent, entity: any): void {
    if (event.button === 2) return;
    this.isLongPress = false;
    this.pressTimer = setTimeout(() => {
      this.isLongPress = true;
      if (!this.isEditMode) this.enterEditMode(entity);
    }, 600);
  }

  onPointerUp(): void {
    if (this.pressTimer) {
      clearTimeout(this.pressTimer);
      this.pressTimer = null;
    }
  }

  executeAction(entity: any): void {
    if (this.isLongPress) {
      this.isLongPress = false;
      return; 
    }

    if (this.isEditMode) {
      this.selectForEdit(entity);
      return;
    }

    const domain = entity.entity_id.split('.')[0];
    
    // Ignore actionable clicks on sensors
    if (['camera', 'weather', 'climate'].includes(domain)) return; 
    
    this.audioService.playAction();
    let service = 'turn_on';
    if (entity.state === 'on') service = 'turn_off';
    if (domain === 'lock') service = entity.state === 'locked' ? 'unlock' : 'lock';

    this.haService.executeCommand(domain, service, entity.entity_id);
  }

  // Tells Angular to seamlessly animate the items swapping places
  trackByEntityId(index: number, entity: any): string {
    return entity.entity_id;
  }

  // Converts Home Assistant weather states into icons
  getWeatherIcon(state: string): string {
    const s = (state || '').toLowerCase().replace(/\s/g, '');
    if (s.includes('sunny') || s.includes('clear')) return '☀️';
    if (s.includes('partlycloudy')) return '⛅';
    if (s.includes('cloudy')) return '☁️';
    if (s.includes('rain') || s.includes('drizzle')) return '🌧️';
    if (s.includes('snow') || s.includes('flurries')) return '❄️';
    if (s.includes('storm') || s.includes('lightning')) return '⛈️';
    if (s.includes('wind')) return '💨';
    if (s.includes('fog') || s.includes('mist')) return '🌫️';
    return '🌡️';
  }

  ngOnDestroy(): void {
    this.subs.unsubscribe();
  }
}