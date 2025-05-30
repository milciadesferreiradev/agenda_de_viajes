import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { TripPlannerPage } from './trip-planner.page';

const routes: Routes = [
  {
    path: '',
    component: TripPlannerPage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class TripPlannerPageRoutingModule {}
