import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { BsDatepickerModule } from 'ngx-bootstrap/datepicker';
import { PlannerStore } from '../../../../core/store/planner.store';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [CommonModule, FormsModule, BsDatepickerModule],
  templateUrl: './header.html',
  styleUrl: './header.scss'
})
export class HeaderComponent {
  store = inject(PlannerStore);
  
  bsValue: Date = new Date();

  constructor() {
    // Sync local date with store
    const storeDate = new Date(this.store.currentDate());
    this.bsValue = storeDate;
  }

  onDateChange(value: Date) {
    if (value) {
      // Adjust for timezone to get correct YYYY-MM-DD
      const offset = value.getTimezoneOffset() * 60000;
      const localDate = new Date(value.getTime() - offset);
      const dateStr = localDate.toISOString().split('T')[0];
      this.store.setDate(dateStr);
    }
  }

  prevMonth() {
    const currentDateStr = this.store.currentDate();
    const [y, m, d] = currentDateStr.split('-').map(Number);
    const current = new Date(y, m - 1, d); // Local date
    
    current.setMonth(current.getMonth() - 1);
    this.bsValue = current;
    this.onDateChange(current);
  }

  nextMonth() {
    const currentDateStr = this.store.currentDate();
    const [y, m, d] = currentDateStr.split('-').map(Number);
    const current = new Date(y, m - 1, d); // Local date
    
    current.setMonth(current.getMonth() + 1);
    this.bsValue = current;
    this.onDateChange(current);
  }
}
