import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { TripPlannerPageRoutingModule } from './trip-planner-routing.module';

import { TripPlannerPage } from './trip-planner.page';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,  // Necesario para FormBuilder
    IonicModule,
    TripPlannerPageRoutingModule
  ],
  declarations: [TripPlannerPage]
})
export class TripPlannerPageModule {}
