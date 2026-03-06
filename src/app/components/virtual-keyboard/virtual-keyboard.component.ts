import { Component, EventEmitter, Output } from '@angular/core';
import { AudioService } from '../../services/audio.service';

@Component({
    selector: 'app-virtual-keyboard',
    templateUrl: './virtual-keyboard.component.html',
    styleUrls: ['./virtual-keyboard.component.scss'],
    standalone: false
})
export class VirtualKeyboardComponent {
  @Output() keyPress = new EventEmitter<string>();

  // Full QWERTY Layout tailored for entering URLs and Tokens
  rows = [
    ['1','2','3','4','5','6','7','8','9','0','-','='],
    ['q','w','e','r','t','y','u','i','o','p','/'],
    ['a','s','d','f','g','h','j','k','l',':','.'],
    ['z','x','c','v','b','n','m','_','?']
  ];

  constructor(private audioService: AudioService) {}

  onKey(key: string) {
    this.audioService.playChirp();
    this.keyPress.emit(key);
  }
}
