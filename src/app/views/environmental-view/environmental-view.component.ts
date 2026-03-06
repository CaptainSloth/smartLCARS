import { Component, OnInit, OnDestroy, ChangeDetectorRef } from '@angular/core';
import { HomeAssistantService } from '../../services/home-assistant.service';
import { AudioService } from '../../services/audio.service';
import { Subscription } from 'rxjs';

@Component({
    selector: 'app-environmental-view',
    templateUrl: './environmental-view.component.html',
    styleUrls: ['./environmental-view.component.scss'],
    standalone: false
})
export class EnvironmentalViewComponent implements OnInit, OnDestroy {
  private entitiesSub!: Subscription;

  public climates: any[] = [];
  public weather: any[] = [];

  // Modal Tracking Variables
  public entityToPin: any = null;
  public entityIsPinned: boolean = false;
  private pressTimer: any;
  public isLongPress: boolean = false;

  constructor(
    private haService: HomeAssistantService,
    private audioService: AudioService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.audioService.playAmbientHum();
    
    this.entitiesSub = this.haService.entities$.subscribe(entities => {
      if (!entities) return;
      this.climates = this.haService.getEntitiesByDomain('climate');
      this.weather = this.haService.getEntitiesByDomain('weather');
      this.cdr.detectChanges();
    });
  }

  // --- UNIFIED POINTER LOGIC ---

  onContextMenu(event: MouseEvent, entity: any): void {
    event.preventDefault(); 
    this.openAssignmentModal(entity);
  }

  onPointerDown(event: PointerEvent, entity: any): void {
    if (event.button === 2) return; 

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
    this.cdr.detectChanges(); 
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

  // --- STANDARD TAP ACTIONS ---

  adjustTemp(entityId: string, currentTemp: number, amount: number): void {
    if (this.isLongPress) {
      this.isLongPress = false;
      return; 
    }
    this.audioService.playAction();
    const newTemp = currentTemp + amount;
    this.haService.executeCommand('climate', 'set_temperature', entityId, { temperature: newTemp });
  }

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
    if (this.entitiesSub) {
      this.entitiesSub.unsubscribe();
    }
  }
}