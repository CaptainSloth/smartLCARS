import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { CommandViewComponent } from './views/command-view/command-view.component';
import { TacticalViewComponent } from './views/tactical-view/tactical-view.component';
import { EnvironmentalViewComponent } from './views/environmental-view/environmental-view.component';
import { EngineeringViewComponent } from './views/engineering-view/engineering-view.component';
import { SectorViewComponent } from './views/sector-view/sector-view.component';

const routes: Routes = [
  // Redirect the base URL directly to the Command terminal
  { path: '', redirectTo: '/command', pathMatch: 'full' },
  
  // Register the active views
  { path: 'command', component: CommandViewComponent },
  { path: 'tactical', component: TacticalViewComponent },
  { path: 'environmental', component: EnvironmentalViewComponent },
  { path: 'engineering', component: EngineeringViewComponent },
  { path: 'sectors', component: SectorViewComponent },
  
  // Placeholders for the other terminals you outlined in PROJECT.md
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }