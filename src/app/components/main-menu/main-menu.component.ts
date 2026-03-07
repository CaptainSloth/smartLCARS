import { Component, OnInit, OnDestroy } from '@angular/core';
import { Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { HomeAssistantService } from '../../services/home-assistant.service';
import { AudioService } from '../../services/audio.service';

@Component({
    selector: 'app-main-menu',
    templateUrl: './main-menu.component.html',
    styleUrls: ['./main-menu.component.scss'],
    standalone: false
})
export class MainMenuComponent implements OnInit, OnDestroy {
  private entitiesSub!: Subscription;
  
  public availableMenus: { label: string, route: string, color: string }[] = [];

  constructor(
    private haService: HomeAssistantService,
    public audioService: AudioService,
    private router: Router
  ) {}

  ngOnInit(): void {
    // 1. Draw the permanent core menus immediately
    this.buildMenu(new Set());

    // 2. Listen for the real-time data to add the dynamic menus
    this.entitiesSub = this.haService.entities$.subscribe(entities => {
      if (!entities) return;

      const activeDomains = new Set(Object.keys(entities).map(id => id.split('.')[0]));
      this.buildMenu(activeDomains);
    });
  }

  private buildMenu(domains: Set<string>): void {
    const menus = [];

    // Main Operations is always available
    menus.push({ label: 'COMMAND', route: '/command', color: 'bg-orange' });

    // Deck Sectors is always available
    menus.push({ label: 'DECK SECTORS', route: '/sectors', color: 'bg-gold' });

    // Auto-Discover: Show Environmental if climate, weather, or fans exist
    if (domains.has('climate') || domains.has('weather') || domains.has('fan')) {
      menus.push({ label: 'ENVIRONMENT', route: '/environmental', color: 'bg-tan' });
    }

    // Auto-Discover: Show Tactical if security devices exist
    if (domains.has('camera') || domains.has('lock') || domains.has('alarm_control_panel')) {
      menus.push({ label: 'TACTICAL', route: '/tactical', color: 'bg-red' });
    }

    // Engineering is always available for system telemetry
    menus.push({ label: 'ENGINEERING', route: '/engineering', color: 'bg-purple' });

    this.availableMenus = menus;
  }

  navigate(route: string): void {
    this.audioService.playChirp();
    this.router.navigate([route]);
  }

  ngOnDestroy(): void {
    if (this.entitiesSub) this.entitiesSub.unsubscribe();
  }
}
