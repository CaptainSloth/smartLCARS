import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';

import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';

// Components
import { LcarsElbowComponent } from './components/lcars-elbow/lcars-elbow.component';
import { MainMenuComponent } from './components/main-menu/main-menu.component';

// Views / Terminals
import { CommandViewComponent } from './views/command-view/command-view.component';
import { TacticalViewComponent } from './views/tactical-view/tactical-view.component';
import { EnvironmentalViewComponent } from './views/environmental-view/environmental-view.component';
import { EngineeringViewComponent } from './views/engineering-view/engineering-view.component';
import { SectorViewComponent } from './views/sector-view/sector-view.component';

@NgModule({
  declarations: [
    AppComponent,
    LcarsElbowComponent,
    MainMenuComponent,
    CommandViewComponent,
    TacticalViewComponent,
    EnvironmentalViewComponent,
    EngineeringViewComponent,
    SectorViewComponent
  ],
  imports: [
    BrowserModule,
    AppRoutingModule
  ],
  providers: [],
  bootstrap: [AppComponent]
})
export class AppModule { }