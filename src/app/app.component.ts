import { Component } from '@angular/core';
import { HeaderComponent } from './features/planner/components/header/header';
import { PlannerGrid } from './features/planner/components/planner-grid/planner-grid';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [HeaderComponent, PlannerGrid],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss'
})
export class AppComponent {
  title = 'manpower-planner';
}


