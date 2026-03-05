import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class AudioService {
  private ambientHum: HTMLAudioElement | null = null;

  private playSound(filename: string): void {
    const audio = new Audio(`assets/sounds/${filename}`);
    audio.play().catch(err => {
      console.warn(`LCARS Audio: Missing file or blocked playback for ${filename}`);
    });
  }

  playChirp(): void { this.playSound('lcars-chirp.mp3'); }
  playAction(): void { this.playSound('lcars-action.mp3'); } // NEW: System activation sound
  playError(): void { this.playSound('lcars-error.mp3'); }

  playAmbientHum(): void {
    if (!this.ambientHum) {
      this.ambientHum = new Audio('assets/sounds/ship-hum.mp3');
      this.ambientHum.loop = true;
      this.ambientHum.volume = 0.2;
    }
    // Only play if it is not already playing
    if (this.ambientHum.paused) {
      this.ambientHum.play().catch(e => console.warn('Hum missing or blocked'));
    }
  }

  stopAmbientHum(): void {
    if (this.ambientHum && !this.ambientHum.paused) {
      this.ambientHum.pause();
    }
  }
}
