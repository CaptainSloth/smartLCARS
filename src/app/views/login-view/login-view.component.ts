import { Component, OnInit } from '@angular/core';
import { HomeAssistantService } from '../../services/home-assistant.service';
import { AudioService } from '../../services/audio.service';

@Component({
    selector: 'app-login-view',
    templateUrl: './login-view.component.html',
    styleUrls: ['./login-view.component.scss'],
    standalone: false
})
export class LoginViewComponent implements OnInit {
  public haUrl: string = '';
  public haToken: string = '';
  
  public activeInput: 'url' | 'token' | null = null;
  public showKeyboard: boolean = false;

  constructor(private haService: HomeAssistantService, private audioService: AudioService) {}

  ngOnInit() {
    // SSR Guard
    if (typeof localStorage !== 'undefined') {
      this.haUrl = localStorage.getItem('LCARS_WEB_URL') || '';
      this.haToken = localStorage.getItem('LCARS_WEB_TOKEN') || '';
    }
  }

  // Update values from standard physical keyboard typing
  updateField(field: 'url' | 'token', event: Event) {
    const val = (event.target as HTMLInputElement).value;
    if (field === 'url') this.haUrl = val;
    if (field === 'token') this.haToken = val;
  }

  toggleKeyboard(field: 'url' | 'token') {
    this.audioService.playChirp();
    this.activeInput = field;
    this.showKeyboard = true;
  }

  // Handle virtual touch keyboard presses
  handleVirtualKey(key: string) {
    if (!this.activeInput) return;
    
    let currentVal = this.activeInput === 'url' ? this.haUrl : this.haToken;

    if (key === 'BACKSPACE') currentVal = currentVal.slice(0, -1);
    else if (key === 'CLEAR') currentVal = '';
    else currentVal += key;

    if (this.activeInput === 'url') this.haUrl = currentVal;
    if (this.activeInput === 'token') this.haToken = currentVal;
  }

  connect() {
    this.audioService.playAction();
    // SSR Guard
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem('LCARS_WEB_URL', this.haUrl);
      localStorage.setItem('LCARS_WEB_TOKEN', this.haToken);
    }
    this.haService.connect(this.haUrl, this.haToken);
  }
}
