import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-lcars-elbow',
  templateUrl: './lcars-elbow.component.html',
  styleUrls: ['./lcars-elbow.component.scss']
})
export class LcarsElbowComponent {
  @Input() title: string = 'MAIN ENGINEERING';
}