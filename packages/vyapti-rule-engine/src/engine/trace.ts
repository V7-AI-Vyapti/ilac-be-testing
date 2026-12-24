import type {
    TraceEvent,
    TraceEventType,
    TracePhase,
} from '../types/engine.types.js';

class TraceLog {
    private readonly events: TraceEvent[] = [];
    private nextSeq = 1;

    add(args: {
        phase: TracePhase;
        eventType: TraceEventType;
        passNo?: number | null;
        ruleId?: string | null;
        ruleName?: string | null;
        factKey?: string | null;
        recommendationCode?: string | null;
        detail?: Record<string, unknown>;
    }): void {
        this.events.push({
            seq: this.nextSeq,
            passNo: args.passNo ?? null,
            phase: args.phase,
            eventType: args.eventType,
            ruleId: args.ruleId ?? null,
            ruleName: args.ruleName ?? null,
            factKey: args.factKey ?? null,
            recommendationCode: args.recommendationCode ?? null,
            detail: args.detail ?? {},
        });
        this.nextSeq += 1;
    }

    list(): TraceEvent[] {
        return this.events.slice();
    }
}

export { TraceLog };
