import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class AudioService {
  
  /**
   * Core playback function.
   * Assumes audio files are stored in src/assets/sounds/
   */
  private playSound(filename: string): void {
    const audio = new Audio(`assets/sounds/${filename}`);
    audio.play().catch(err => {
      console.warn('LCARS Audio: Playback failed or was blocked by browser policy.', err);
    });
  }

  // Standard confirmation chirp for buttons
  playChirp(): void {
    this.playSound('lcars-chirp.mp3'); 
  }

  // Double-beep for errors or unavailable commands
  playError(): void {
    this.playSound('lcars-error.mp3');
  }

  // Background hum for main engineering or tactical views
  playAmbientHum(): void {
    const hum = new Audio('assets/sounds/ship-hum.mp3');
    hum.loop = true;
    hum.volume = 0.2;
    hum.play();
  }
}