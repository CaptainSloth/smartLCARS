import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { CommandViewComponent } from './views/command-view/command-view.component';

const routes: Routes = [
  // Redirect the base URL directly to the Command terminal
  { path: '', redirectTo: '/command', pathMatch: 'full' },
  
  // Register the views
  { path: 'command', component: CommandViewComponent },
  
  // Placeholders for the other terminals you outlined in PROJECT.md
  // { path: 'environmental', component: EnvironmentalViewComponent },
  // { path: 'tactical', component: TacticalViewComponent },
  // { path: 'engineering', component: EngineeringViewComponent },
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }