import { Injectable } from '@nestjs/common';

type CounterValue = { value: number; labels?: Record<string, string> };

@Injectable()
export class MetricsService {
  private counters = new Map<string, CounterValue[]>();
  private durations = new Map<string, CounterValue[]>();

  recordCounter(name: string, value = 1, labels?: Record<string, string>): void {
    const entries = this.counters.get(name) ?? [];
    entries.push({ value, labels });
    this.counters.set(name, entries);
  }

  recordDuration(name: string, milliseconds: number, labels?: Record<string, string>): void {
    const entries = this.durations.get(name) ?? [];
    entries.push({ value: milliseconds, labels });
    this.durations.set(name, entries);
  }

  getSnapshot() {
    return {
      counters: Object.fromEntries(this.counters.entries()),
      durations: Object.fromEntries(this.durations.entries())
    };
  }
}

