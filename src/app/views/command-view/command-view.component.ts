import { Component, OnInit, OnDestroy } from '@angular/core';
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

  constructor(
    private haService: HomeAssistantService,
    private audioService: AudioService
  ) {}

  ngOnInit(): void {
    // Listen for updates from both the live data AND the pinned storage list
    this.subs.add(this.haService.entities$.subscribe(entities => {
      if (entities) this.updatePinnedDisplay(entities);
    }));

    this.subs.add(this.haService.pinnedEntities$.subscribe(() => {
      const entities = this.haService.entities$.getValue();
      if (entities) this.updatePinnedDisplay(entities);
    }));
  }

  updatePinnedDisplay(entities: any): void {
    const pinnedIds = this.haService.pinnedEntities$.getValue();
    
    this.pinnedItems = pinnedIds.map(id => {
      const ent = entities[id];
      if (!ent) return null;

      // Ensure cameras get their live stream URL calculated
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

  executeAction(entity: any): void {
    this.audioService.playChirp();
    const domain = entity.entity_id.split('.')[0];
    
    if (domain === 'camera') return; // Cameras are view-only here
    
    let service = 'turn_on';
    if (entity.state === 'on') service = 'turn_off';
    if (domain === 'lock') service = entity.state === 'locked' ? 'unlock' : 'lock';

    this.haService.executeCommand(domain, service, entity.entity_id);
  }

  // Allow unpinning directly from the Command board via Right-Click
  unpin(event: MouseEvent, entity: any): void {
    event.preventDefault();
    this.audioService.playChirp();
    this.haService.togglePinEntity(entity.entity_id);
  }

  ngOnDestroy(): void {
    this.subs.unsubscribe();
  }
}
