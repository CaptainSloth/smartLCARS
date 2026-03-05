import { Component, OnInit, OnDestroy } from '@angular/core';
import { Subscription } from 'rxjs';
import { HomeAssistantService } from '../../services/home-assistant.service';
import { AudioService } from '../../services/audio.service';

@Component({
  selector: 'app-environmental-view',
  templateUrl: './environmental-view.component.html',
  styleUrls: ['./environmental-view.component.scss']
})
export class EnvironmentalViewComponent implements OnInit, OnDestroy {
  private entitiesSub!: Subscription;
  
  // Arrays to hold our auto-discovered devices
  public thermostats: any[] = [];
  public tempSensors: any[] = [];
  public weather: any[] = [];

  constructor(
    private haService: HomeAssistantService,
    private audioService: AudioService
  ) {}

  ngOnInit(): void {
    // Subscribe to the live data stream
    this.entitiesSub = this.haService.entities$.subscribe(entities => {
      if (!entities) return;

      // Auto-discover all climate control devices
      this.thermostats = this.haService.getEntitiesByDomain('climate');
      this.weather = this.haService.getEntitiesByDomain('weather');
      
      // Auto-discover sensors, but filter specifically for temperature sensors
      this.tempSensors = this.haService.getEntitiesByDomain('sensor')
        .filter(sensor => sensor.attributes.device_class === 'temperature');
    });
  }

  // Example method for interacting with dynamically generated buttons
  adjustTemp(entityId: string, currentTemp: number, amount: number): void {
    this.audioService.playAction(); // CHANGED FROM playChirp()
    const newTemp = currentTemp + amount;
    this.haService.executeCommand('climate', 'set_temperature', entityId, { temperature: newTemp });
  }

  ngOnDestroy(): void {
    if (this.entitiesSub) this.entitiesSub.unsubscribe();
  }
}
