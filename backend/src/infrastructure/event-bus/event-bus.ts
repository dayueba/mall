export interface DomainEvent<TPayload = unknown> {
  name: string;
  occurredAt: Date;
  payload: TPayload;
}

export interface EventBus {
  publish<TPayload>(event: DomainEvent<TPayload>): Promise<void>;
  subscribe(eventName: string, handler: (event: DomainEvent) => Promise<void>): void;
}

export class InMemoryEventBus implements EventBus {
  private handlers = new Map<string, Array<(event: DomainEvent) => Promise<void>>>();

  async publish<TPayload>(event: DomainEvent<TPayload>): Promise<void> {
    const subscribers = this.handlers.get(event.name) ?? [];
    await Promise.all(subscribers.map((handler) => handler(event)));
  }

  subscribe(eventName: string, handler: (event: DomainEvent) => Promise<void>): void {
    const subscribers = this.handlers.get(eventName) ?? [];
    subscribers.push(handler);
    this.handlers.set(eventName, subscribers);
  }
}

