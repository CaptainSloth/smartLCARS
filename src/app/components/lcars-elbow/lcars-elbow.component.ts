import { Component, Input, OnInit, OnDestroy } from '@angular/core';
import { HomeAssistantService } from '../../services/home-assistant.service';
import { Subscription } from 'rxjs';

@Component({
    selector: 'app-lcars-elbow',
    templateUrl: './lcars-elbow.component.html',
    styleUrls: ['./lcars-elbow.component.scss'],
    standalone: false
})
export class LcarsElbowComponent implements OnInit, OnDestroy {
  @Input() title: string = 'LCARS MAINFRAME';

  public connectionStatus: string = 'disconnected';
  private sub!: Subscription;

  public currentTime: string = '';
  public currentDate: string = '';
  private timerInterval: any;

  public isDesktop: boolean = false;

  constructor(private haService: HomeAssistantService) {
     this.isDesktop = typeof window !== 'undefined' && !!window.electronAPI && !!window.electronAPI.closeApp;
  }

  ngOnInit() {
    this.updateClock();
    this.timerInterval = setInterval(() => this.updateClock(), 1000);

    this.sub = this.haService.connectionStatus$.subscribe(status => {
      this.connectionStatus = status;
    });
  }

  ngOnDestroy() {
    if (this.timerInterval) clearInterval(this.timerInterval);
    if (this.sub) this.sub.unsubscribe();
  }

  updateClock() {
    const now = new Date();
    this.currentTime = now.toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' });
    this.currentDate = now.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' }).toUpperCase();
  }

  closeApp() {
    if (this.isDesktop) {
      window.electronAPI.closeApp();
    }
  }

  retryConnection() {
    if (this.connectionStatus !== 'connected' && typeof window !== 'undefined') {
      window.location.reload();
    }
  }
}
