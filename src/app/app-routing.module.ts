import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { CommandViewComponent } from './views/command-view/command-view.component';
import { TacticalViewComponent } from './views/tactical-view/tactical-view.component';

const routes: Routes = [
  // Redirect the base URL directly to the Command terminal
  { path: '', redirectTo: '/command', pathMatch: 'full' },
  
  // Register the active views
  { path: 'command', component: CommandViewComponent },
  { path: 'tactical', component: TacticalViewComponent },
  
  // Placeholders for the other terminals you outlined in PROJECT.md
  // { path: 'environmental', component: EnvironmentalViewComponent },
  // { path: 'engineering', component: EngineeringViewComponent },
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }