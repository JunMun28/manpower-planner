import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PlannerGrid } from './planner-grid';

describe('PlannerGrid', () => {
  let component: PlannerGrid;
  let fixture: ComponentFixture<PlannerGrid>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PlannerGrid]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PlannerGrid);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
