import { Component, OnInit, OnDestroy } from '@angular/core';

@Component({
    selector: 'app-engineering-view',
    templateUrl: './engineering-view.component.html',
    styleUrls: ['./engineering-view.component.scss'],
    standalone: false
})
export class EngineeringViewComponent implements OnInit, OnDestroy {
  public memUsage: string = '0.0';
  public cpuLoad: string = '0.00';
  public uptime: number = 0;
  
  private statsInterval: any;

  ngOnInit(): void {
    this.fetchTelemetry();
    // Poll the Node.js backend every 2 seconds
    this.statsInterval = setInterval(() => this.fetchTelemetry(), 2000);
  }

  async fetchTelemetry(): Promise<void> {
    // Only attempt to fetch if the bridge exists (Desktop Mode)
    if (window.electronAPI && window.electronAPI.getSystemStats) {
      try {
        const stats = await window.electronAPI.getSystemStats();
        this.memUsage = stats.memPercentage;
        this.cpuLoad = stats.cpuLoad;
        this.uptime = stats.uptime;
      } catch (e) {
        console.error('LCARS: Telemetry fetch failed', e);
      }
    } else {
      // Fallback for Web Mode
      this.memUsage = 'N/A';
      this.cpuLoad = 'WEB';
      this.uptime = 0; // Or track the time since the webpage was loaded
    }
  }

  formatUptime(seconds: number): string {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = Math.floor(seconds % 60);
    return `${h}h ${m}m ${s}s`;
  }

  ngOnDestroy(): void {
    if (this.statsInterval) {
      clearInterval(this.statsInterval);
    }
  }
}
