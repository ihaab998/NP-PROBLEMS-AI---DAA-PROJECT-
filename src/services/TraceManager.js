export class TraceManager {
  constructor() {
    this.events = [];
    this.snapshots = [];
    this.metadata = {};
    this.startTime = 0;
  }

  setMetadata(key, value) {
    this.metadata[key] = value;
  }

  start() {
    this.events = [];
    this.snapshots = [];
    this.startTime = Date.now();
    this.addEvent('SYSTEM', 'Started execution tracing');
  }

  /**
   * Records a decision event in the recursion tree.
   * @param {string} type 'DECISION' | 'PRUNE' | 'SOLUTION' | 'BACKTRACK'
   * @param {object} data Contextual data
   */
  addEvent(type, message, data = {}) {
    // Deep-clone state immediately — the solver mutates state in-place during
    // backtracking, so storing a reference would cause every event to reflect
    // the final (unwound) state value (i.e. all nodes showing the same number).
    let stateSnapshot = null;
    if (data.state !== null && data.state !== undefined) {
      try {
        stateSnapshot = JSON.parse(JSON.stringify(data.state));
      } catch {
        stateSnapshot = data.state; // fallback if not serialisable
      }
    }
    const event = {
      id: crypto.randomUUID(),
      timestamp: Date.now() - this.startTime,
      type,
      message,
      depth: data.depth || 0,
      state: stateSnapshot,
      reason: data.reason || ''
    };
    this.events.push(event);
    return event;
  }

  addSnapshot(id, data) {
    this.snapshots.push({ id, data, timestamp: Date.now() - this.startTime });
  }

  getTrace() {
    return {
      events: this.events,
      snapshots: this.snapshots,
      metadata: this.metadata,
      duration: Date.now() - this.startTime
    };
  }
}
