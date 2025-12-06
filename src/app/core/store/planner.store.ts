import { Injectable, computed, signal, effect, inject } from '@angular/core';
import { PlannerState, ScheduleEntry, User, Shift } from '../models/planner.model';
import { MockDataService } from '../services/mock-data.service';

@Injectable({
  providedIn: 'root',
})
export class PlannerStore {
  private mockDataService = inject(MockDataService);

  // State Signals
  private state = signal<PlannerState>({
    users: [],
    shifts: [],
    entries: [],
    currentDate: new Date().toISOString().split('T')[0], // YYYY-MM-DD
    viewMode: 'month',
    loading: false,
  });

  // Selectors
  users = computed(() => this.state().users);
  shifts = computed(() => this.state().shifts);
  entries = computed(() => this.state().entries);
  currentDate = computed(() => this.state().currentDate);
  loading = computed(() => this.state().loading);

  // Computed Selectors for Grid
  // We want to organize entries by user and date for easy lookup in the grid
  entriesMap = computed(() => {
    const map = new Map<string, ScheduleEntry>();
    this.entries().forEach((entry) => {
      map.set(`${entry.userId}_${entry.date}`, entry);
    });
    return map;
  });

  constructor() {
    this.loadInitialData();
  }

  loadInitialData() {
    this.state.update((s) => ({ ...s, loading: true }));

    // Simulate API call
    setTimeout(() => {
      const users = this.mockDataService.getUsers();
      const shifts = this.mockDataService.getShifts();
      const today = new Date();

      // Generate entries for Current Month AND Previous Month to cover the 21st-20th overlap
      const currentMonthEntries = this.mockDataService.generateRandomEntries(
        users,
        today.getFullYear(),
        today.getMonth()
      );
      const prevMonthEntries = this.mockDataService.generateRandomEntries(
        users,
        today.getFullYear(),
        today.getMonth() - 1
      );

      // Also next month for good measure if user clicks next immediately
      const nextMonthEntries = this.mockDataService.generateRandomEntries(
        users,
        today.getFullYear(),
        today.getMonth() + 1
      );

      this.state.update((s) => ({
        ...s,
        users,
        shifts,
        entries: [...prevMonthEntries, ...currentMonthEntries, ...nextMonthEntries],
        loading: false,
      }));
    }, 500);
  }

  setDate(date: string) {
    this.state.update((s) => ({ ...s, currentDate: date }));
    // In a real app, we would reload entries for the new date range here
    // For mock, we already generated enough data or we could generate more on the fly
    this.ensureDataForDate(new Date(date));
  }

  private ensureDataForDate(date: Date) {
    // Simple check to see if we need to generate more mock data
    // In a real app this would be a fetch call
    const year = date.getFullYear();
    const month = date.getMonth();
    // Just generate for the selected month and surrounding to be safe
    const users = this.state().users;
    const newEntries = [
      ...this.mockDataService.generateRandomEntries(users, year, month - 1),
      ...this.mockDataService.generateRandomEntries(users, year, month),
      ...this.mockDataService.generateRandomEntries(users, year, month + 1),
    ];

    // Merge with existing (naive merge)
    this.state.update((s) => ({
      ...s,
      entries: [...s.entries, ...newEntries], // Duplicates might exist but Map handles latest by ID/Date usually.
      // Actually duplicate objects are fine for mock, map uses ID_Date key.
    }));
  }

  updateEntry(entry: ScheduleEntry) {
    this.state.update((s) => {
      const existingIndex = s.entries.findIndex((e) => e.id === entry.id);
      let newEntries = [...s.entries];

      if (existingIndex > -1) {
        newEntries[existingIndex] = entry;
      } else {
        newEntries.push(entry);
      }

      return { ...s, entries: newEntries };
    });
  }

  deleteEntry(id: string) {
    this.state.update((s) => ({
      ...s,
      entries: s.entries.filter((e) => e.id !== id),
    }));
  }
}
