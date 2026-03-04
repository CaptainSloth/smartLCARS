import { Component, OnInit, OnDestroy } from '@angular/core';
import { Subscription } from 'rxjs';
import { HomeAssistantService } from '../../services/home-assistant.service';
import { AudioService } from '../../services/audio.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-main-menu',
  templateUrl: './main-menu.component.html',
  styleUrls: ['./main-menu.component.scss']
})
export class MainMenuComponent implements OnInit, OnDestroy {
  private entitiesSub!: Subscription;
  public detectedDomains: string[] = [];
  
  // Mapping HA domains to LCARS terminal names and routes
  private domainMap: { [key: string]: { label: string, route: string } } = {
    'climate': { label: 'ENVIRONMENTAL', route: '/environmental' },
    'lock': { label: 'TACTICAL', route: '/tactical' },
    'camera': { label: 'TACTICAL', route: '/tactical' },
    'light': { label: 'COMMAND', route: '/command' },
    'switch': { label: 'COMMAND', route: '/command' },
    'sensor': { label: 'ENGINEERING', route: '/environmental' }
  };

  public menuItems: { label: string, route: string }[] = [
    { label: 'COMMAND', route: '/command' } // Default always present
  ];

  constructor(
    private haService: HomeAssistantService,
    public audioService: AudioService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.entitiesSub = this.haService.entities$.subscribe(entities => {
      if (!entities) return;

      const domains = new Set<string>();
      Object.keys(entities).forEach(entityId => {
        domains.add(entityId.split('.')[0]);
      });

      this.updateMenu(Array.from(domains));
    });
  }

  private updateMenu(domains: string[]): void {
    const newItems = new Map<string, string>();
    newItems.set('/command', 'COMMAND');

    domains.forEach(domain => {
      if (this.domainMap[domain]) {
        const item = this.domainMap[domain];
        newItems.set(item.route, item.label);
      }
    });

    this.menuItems = Array.from(newItems.entries()).map(([route, label]) => ({ route, label }));
  }

  navigate(route: string): void {
    this.audioService.playChirp();
    this.router.navigate([route]);
  }

  ngOnDestroy(): void {
    if (this.entitiesSub) this.entitiesSub.unsubscribe();
  }
}
