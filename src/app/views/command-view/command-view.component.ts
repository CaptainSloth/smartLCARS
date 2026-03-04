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
  private entitiesSub!: Subscription;
  public lights: any[] = []; 

  constructor(
    private haService: HomeAssistantService,
    private audioService: AudioService
  ) {}

  ngOnInit(): void {
    this.entitiesSub = this.haService.entities$.subscribe(entities => {
      if (!entities) return;
      this.lights = this.haService.getEntitiesByDomain('light');
    });
  }

  toggleLight(entityId: string, currentState: string): void {
    this.audioService.playChirp();
    const service = currentState === 'on' ? 'turn_off' : 'turn_on';
    this.haService.executeCommand('light', service, entityId);
  }

  ngOnDestroy(): void {
    if (this.entitiesSub) this.entitiesSub.unsubscribe();
  }
}
