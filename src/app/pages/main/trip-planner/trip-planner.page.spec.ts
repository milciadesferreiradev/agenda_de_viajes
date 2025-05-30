import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TripPlannerPage } from './trip-planner.page';

describe('TripPlannerPage', () => {
  let component: TripPlannerPage;
  let fixture: ComponentFixture<TripPlannerPage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(TripPlannerPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
