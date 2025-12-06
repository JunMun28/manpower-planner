import { Injectable, computed, signal, inject } from '@angular/core';
import type { PlannerState, ScheduleEntry } from '../models/planner.model';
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
    shiftGroupSchedules: new Map(), // Initialize empty map
    currentDate: new Date().toISOString().split('T')[0], // YYYY-MM-DD
    dateRange: null,
    viewMode: 'month',
    loading: false,
  });

  // Selectors
  users = computed(() => this.state().users);
  shifts = computed(() => this.state().shifts);
  entries = computed(() => this.state().entries);
  shiftGroupSchedules = computed(() => this.state().shiftGroupSchedules);
  currentDate = computed(() => this.state().currentDate);
  dateRange = computed(() => this.state().dateRange);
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
      const year = today.getFullYear();
      const month = today.getMonth();

      // Generate Group Schedules first
      const groupSchedules = this.mockDataService.generateGroupSchedules(shifts, year, month);

      // Also for prev/next months
      const prevGroupSchedules = this.mockDataService.generateGroupSchedules(
        shifts,
        year,
        month - 1
      );
      const nextGroupSchedules = this.mockDataService.generateGroupSchedules(
        shifts,
        year,
        month + 1
      );

      // Merge schedules (simplified merge: just keeping current for now or handling overlap better)
      // Actually, Map key is shiftCode, value is Map<DateStr, Code>. We need to merge the inner maps.
      shifts.forEach((shift) => {
        const currentMap = groupSchedules.get(shift.code);
        const prevMap = prevGroupSchedules.get(shift.code);
        const nextMap = nextGroupSchedules.get(shift.code);

        if (currentMap && prevMap && nextMap) {
          prevMap.forEach((v, k) => currentMap.set(k, v));
          nextMap.forEach((v, k) => currentMap.set(k, v));
        }
      });

      // Generate entries based on schedules
      const currentMonthEntries = this.mockDataService.generateRandomEntries(
        users,
        year,
        month,
        groupSchedules
      );
      const prevMonthEntries = this.mockDataService.generateRandomEntries(
        users,
        year,
        month - 1,
        prevGroupSchedules
      );
      const nextMonthEntries = this.mockDataService.generateRandomEntries(
        users,
        year,
        month + 1,
        nextGroupSchedules
      );

      this.state.update((s) => ({
        ...s,
        users,
        shifts,
        shiftGroupSchedules: groupSchedules,
        entries: [...prevMonthEntries, ...currentMonthEntries, ...nextMonthEntries],
        loading: false,
      }));
    }, 500);
  }

  setDate(date: string) {
    // Parse manually to ensure local year/month is respected
    const [y, m, d] = date.split('-').map(Number);
    const localDate = new Date(y, m - 1, d);

    this.state.update((s) => ({ ...s, currentDate: date, dateRange: null, viewMode: 'month' }));
    this.ensureDataForDate(localDate);
  }

  setDateRange(start: string, end: string) {
    this.state.update((s) => ({
      ...s,
      dateRange: { start, end },
      viewMode: 'custom',
    }));
    this.ensureDataForRange(new Date(start), new Date(end));
  }

  private ensureDataForRange(start: Date, end: Date) {
    const current = new Date(start);
    // Simple loop to cover months
    while (current <= end) {
      this.ensureDataForDate(new Date(current));
      current.setMonth(current.getMonth() + 1);
    }
  }

  private ensureDataForDate(date: Date) {
    const year = date.getFullYear();
    const month = date.getMonth();
    const users = this.state().users;
    const shifts = this.state().shifts;

    // Generate schedules
    const schedules = this.mockDataService.generateGroupSchedules(shifts, year, month);
    // Generate entries
    const newEntries = this.mockDataService.generateRandomEntries(users, year, month, schedules);

    // Merge State
    this.state.update((s) => {
      // Merge Schedules
      const currentSchedules = s.shiftGroupSchedules;
      schedules.forEach((datesMap, shiftCode) => {
        if (!currentSchedules.has(shiftCode)) {
          currentSchedules.set(shiftCode, new Map());
        }
        const currentDatesMap = currentSchedules.get(shiftCode);
        if (currentDatesMap) {
          datesMap.forEach((code, dateStr) => currentDatesMap.set(dateStr, code));
        }
      });

      return {
        ...s,
        shiftGroupSchedules: new Map(currentSchedules), // Trigger change detection
        entries: [...s.entries, ...newEntries],
      };
    });
  }

  updateEntry(entry: ScheduleEntry) {
    this.state.update((s) => {
      const existingIndex = s.entries.findIndex((e) => e.id === entry.id);
      const newEntries = [...s.entries];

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
