import { describe, it, expect } from 'vitest';
import { assertValidTransition } from '../../src/shipments/shipment-state-machine.js';
import { AsyncMutex } from '../../src/common/utils/async-mutex.js';

describe('Dispatch Core Logic', () => {
  it('allows valid shipment status transitions', () => {
    expect(() => assertValidTransition('PENDING', 'ASSIGNED')).not.toThrow();
    expect(() => assertValidTransition('ASSIGNED', 'IN_TRANSIT')).not.toThrow();
    expect(() => assertValidTransition('IN_TRANSIT', 'DELIVERED')).not.toThrow();
  });

  it('rejects invalid shipment status transitions', () => {
    expect(() => assertValidTransition('PENDING', 'DELIVERED')).toThrow();
    expect(() => assertValidTransition('DELIVERED', 'IN_TRANSIT')).toThrow();
  });

  it('serializes concurrent operations with AsyncMutex', async () => {
    const mutex = new AsyncMutex();
    const events: string[] = [];

    const taskA = mutex.runExclusive(async () => {
      events.push('A-start');
      await new Promise((r) => setTimeout(r, 25));
      events.push('A-end');
    });

    const taskB = mutex.runExclusive(async () => {
      events.push('B-start');
      events.push('B-end');
    });

    await Promise.all([taskA, taskB]);
    expect(events).toEqual(['A-start', 'A-end', 'B-start', 'B-end']);
  });
});
