import {
    ENGINE_DEFAULTS,
    ENGINE_ERROR_CODES,
    EVENT_TYPES,
    FACT_SOURCE_TYPES,
    FACT_STATES,
    RECOMMENDATION_STATUS,
    RULE_TYPES,
    TRACE_EVENT_TYPES,
    TRACE_PHASES,
} from '../rule-engine.constants.js';
import type {
    EngineFlag,
    EngineRecommendation,
    EngineRule,
    EngineRunResult,
    FactMap,
    Justification,
    PackSettings,
    WorkingFact,
} from '../types/engine.types.js';
import { collectFactKeys, matchConditions } from './match-conditions.js';
import { rankRecommendations } from './rank-recommendations.js';
import { TraceLog } from './trace.js';
import {
    newId,
    nowIso,
    resolvedSalience,
} from './values.js';
import {
    closedFactMap,
    derivedFactMap,
    findActiveByGroup,
    findMatchable,
    isMatchable,
    sameFactValue,
    snapshotFacts,
    supportIsActive,
} from './working-memory.js';

function runRuleEngine(args: {
    facts: FactMap;
    rules: EngineRule[];
    scopeKey: string;
    scopeStep: string;
    settings?: Partial<PackSettings>;
}): EngineRunResult {
    const settings = resolveSettings(args.settings);
    const trace = new TraceLog();
    const inputFacts = copyFacts(args.facts);
    trace.add({
        phase: TRACE_PHASES.PREPARE,
        eventType: TRACE_EVENT_TYPES.FACTS_PREPARED,
        detail: { facts: inputFacts },
    });

    const scopedRules = filterRules({
        rules: args.rules,
        scopeKey: args.scopeKey,
        scopeStep: args.scopeStep,
    });
    const ruleNames: string[] = [];
    for (const rule of scopedRules) {
        ruleNames.push(rule.name);
    }
    trace.add({
        phase: TRACE_PHASES.FILTER,
        eventType: TRACE_EVENT_TYPES.RULES_FILTERED,
        detail: {
            scopeKey: args.scopeKey,
            scopeStep: args.scopeStep,
            ruleNames,
        },
    });

    const memory = seedMemory(inputFacts, trace);
    const derivation = deriveFacts({
        memory,
        rules: scopedRules,
        settings,
        trace,
    });
    if (!derivation.ok) {
        return failedResult({
            inputFacts,
            memory,
            traces: trace.list(),
            passCount: derivation.passCount,
            rulesLoaded: scopedRules.length,
            rulesMatched: derivation.rulesMatched,
        });
    }

    const closedFacts = closedFactMap(memory);
    const flags = fireFlags({
        facts: closedFacts,
        rules: scopedRules,
        trace,
    });
    const rawRecommendations = fireRecommendations({
        facts: closedFacts,
        rules: scopedRules,
        settings,
        trace,
    });
    const recommendations = rankRecommendations({
        recommendations: rawRecommendations,
        maxRecommendations: settings.maxRecommendations,
    });
    recordRanking(recommendations, trace);
    trace.add({
        phase: TRACE_PHASES.PERSIST,
        eventType: TRACE_EVENT_TYPES.RUN_COMPLETED,
        detail: {
            derivedFactCount: Object.keys(derivedFactMap(memory)).length,
            flagCount: flags.length,
            recommendationCount: countActiveRecommendations(recommendations),
        },
    });

    return {
        status: 'completed',
        errorCode: null,
        errorMessage: null,
        inputFacts,
        closedFacts,
        derivedFacts: derivedFactMap(memory),
        workingFacts: memory,
        justifications: collectJustifications(memory),
        flags,
        recommendations,
        traces: trace.list(),
        passCount: derivation.passCount,
        rulesLoaded: scopedRules.length,
        rulesMatched: derivation.rulesMatched,
    };
}

function resolveSettings(settings?: Partial<PackSettings>): PackSettings {
    return {
        maxPasses: settings?.maxPasses ?? ENGINE_DEFAULTS.MAX_PASSES,
        maxRecommendations:
            settings?.maxRecommendations ?? ENGINE_DEFAULTS.MAX_RECOMMENDATIONS,
        includeHiddenFacts: settings?.includeHiddenFacts ?? false,
    };
}

function copyFacts(facts: FactMap): FactMap {
    const copy: FactMap = {};
    for (const key of Object.keys(facts)) {
        copy[key] = facts[key];
    }
    return copy;
}

function filterRules(args: {
    rules: EngineRule[];
    scopeKey: string;
    scopeStep: string;
}): EngineRule[] {
    const kept: EngineRule[] = [];
    for (const rule of args.rules) {
        if (rule.deletedAt) {
            continue;
        }
        if (!rule.isActive) {
            continue;
        }
        if (rule.approvalStatus !== 'approved') {
            continue;
        }
        if (rule.scopeKey !== args.scopeKey || rule.scopeStep !== args.scopeStep) {
            continue;
        }
        kept.push(rule);
    }
    kept.sort(compareRules);
    return kept;
}

function compareRules(left: EngineRule, right: EngineRule): number {
    if (left.priority !== right.priority) {
        return left.priority - right.priority;
    }
    if (left.name < right.name) {
        return -1;
    }
    if (left.name > right.name) {
        return 1;
    }
    return 0;
}

function seedMemory(facts: FactMap, trace: TraceLog): WorkingFact[] {
    const memory: WorkingFact[] = [];
    for (const key of Object.keys(facts)) {
        const fact: WorkingFact = {
            id: newId(),
            factKey: key,
            value: facts[key],
            sourceType: FACT_SOURCE_TYPES.INPUT,
            state: FACT_STATES.ACTIVE,
            ruleId: null,
            ruleName: null,
            supportingFacts: [],
            salience: ENGINE_DEFAULTS.SALIENCE_BASE,
            contradictionGroup: null,
            mutuallyExclusiveGroup: null,
            createdAt: nowIso(),
        };
        memory.push(fact);
        trace.add({
            phase: TRACE_PHASES.DERIVE,
            eventType: TRACE_EVENT_TYPES.FACT_SEEDED,
            factKey: key,
            detail: { value: facts[key] },
        });
    }
    return memory;
}

function deriveFacts(args: {
    memory: WorkingFact[];
    rules: EngineRule[];
    settings: PackSettings;
    trace: TraceLog;
}): { ok: boolean; passCount: number; rulesMatched: number } {
    const derivationRules = rulesOfType(args.rules, RULE_TYPES.FACT_DERIVATION);
    let rulesMatched = 0;
    for (let passNo = 1; passNo <= args.settings.maxPasses; passNo += 1) {
        const snapshot = snapshotFacts(args.memory);
        let added = 0;
        for (const rule of derivationRules) {
            const matched = matchConditions({
                conditions: rule.conditions,
                facts: snapshot,
            });
            if (!matched) {
                args.trace.add({
                    phase: TRACE_PHASES.DERIVE,
                    eventType: TRACE_EVENT_TYPES.RULE_SKIPPED,
                    passNo,
                    ruleId: rule.id,
                    ruleName: rule.name,
                    detail: { reason: 'conditions_not_met' },
                });
                continue;
            }
            rulesMatched += 1;
            args.trace.add({
                phase: TRACE_PHASES.DERIVE,
                eventType: TRACE_EVENT_TYPES.RULE_MATCHED,
                passNo,
                ruleId: rule.id,
                ruleName: rule.name,
                detail: { matchedFacts: matchedFacts(rule, snapshot) },
            });
            if (rule.event.type !== EVENT_TYPES.ADD_FACT) {
                continue;
            }
            const accepted = applyDerivedFact({
                memory: args.memory,
                rule,
                factKey: rule.event.params.fact,
                value: rule.event.params.value,
                supportingFacts: collectFactKeys(rule.conditions),
                passNo,
                trace: args.trace,
            });
            if (accepted) {
                added += 1;
            }
        }
        if (added === 0) {
            args.trace.add({
                phase: TRACE_PHASES.DERIVE,
                eventType: TRACE_EVENT_TYPES.FIXPOINT,
                passNo,
                detail: { passNo, added: 0 },
            });
            return { ok: true, passCount: passNo, rulesMatched };
        }
    }
    return {
        ok: false,
        passCount: args.settings.maxPasses,
        rulesMatched,
    };
}

function applyDerivedFact(args: {
    memory: WorkingFact[];
    rule: EngineRule;
    factKey: string;
    value: unknown;
    supportingFacts: string[];
    passNo: number;
    trace: TraceLog;
}): boolean {
    const existing = findMatchable(args.memory, args.factKey);
    if (existing && sameFactValue(existing, args.value)) {
        args.trace.add({
            phase: TRACE_PHASES.DERIVE,
            eventType: TRACE_EVENT_TYPES.FACT_DUPLICATE,
            passNo: args.passNo,
            ruleId: args.rule.id,
            ruleName: args.rule.name,
            factKey: args.factKey,
            detail: { value: args.value },
        });
        return false;
    }

    const candidate: WorkingFact = {
        id: newId(),
        factKey: args.factKey,
        value: args.value,
        sourceType: FACT_SOURCE_TYPES.DERIVED,
        state: FACT_STATES.ACTIVE,
        ruleId: args.rule.id,
        ruleName: args.rule.name,
        supportingFacts: args.supportingFacts,
        salience: resolvedSalience({
            salience: args.rule.salience,
            priority: args.rule.priority,
            salienceBase: ENGINE_DEFAULTS.SALIENCE_BASE,
        }),
        contradictionGroup: args.rule.contradictionGroup,
        mutuallyExclusiveGroup: args.rule.mutuallyExclusiveGroup,
        createdAt: nowIso(),
    };

    const conflict = resolveConflicts(args.memory, candidate);
    if (conflict.candidateLoses) {
        candidate.state = FACT_STATES.SUPPRESSED;
        args.memory.push(candidate);
        args.trace.add({
            phase: TRACE_PHASES.DERIVE,
            eventType: TRACE_EVENT_TYPES.FACT_SUPPRESSED,
            passNo: args.passNo,
            ruleId: args.rule.id,
            ruleName: args.rule.name,
            factKey: args.factKey,
            detail: { value: args.value, reason: 'lost_contradiction' },
        });
        return false;
    }
    for (const loser of conflict.peersToSuppress) {
        suppressFact({
            memory: args.memory,
            fact: loser,
            passNo: args.passNo,
            trace: args.trace,
        });
    }

    args.memory.push(candidate);
    args.trace.add({
        phase: TRACE_PHASES.DERIVE,
        eventType: TRACE_EVENT_TYPES.FACT_DERIVED,
        passNo: args.passNo,
        ruleId: args.rule.id,
        ruleName: args.rule.name,
        factKey: args.factKey,
        detail: {
            value: args.value,
            supportingFacts: args.supportingFacts,
        },
    });
    reviveSupportedFacts(args.memory, args.passNo, args.trace);
    return true;
}

function resolveConflicts(
    memory: WorkingFact[],
    candidate: WorkingFact,
): { candidateLoses: boolean; peersToSuppress: WorkingFact[] } {
    const peersToSuppress: WorkingFact[] = [];
    if (candidate.mutuallyExclusiveGroup) {
        const peers = findActiveByGroup(
            memory,
            'mutuallyExclusiveGroup',
            candidate.mutuallyExclusiveGroup,
        );
        const group = resolveGroup(candidate, peers);
        if (group.candidateLoses) {
            return { candidateLoses: true, peersToSuppress: [] };
        }
        appendUniqueFacts(peersToSuppress, group.peersToSuppress);
    }
    if (candidate.contradictionGroup) {
        const peers = findActiveByGroup(
            memory,
            'contradictionGroup',
            candidate.contradictionGroup,
        );
        const competing: WorkingFact[] = [];
        for (const peer of peers) {
            if (peer.factKey !== candidate.factKey) {
                competing.push(peer);
            }
        }
        const group = resolveGroup(candidate, competing);
        if (group.candidateLoses) {
            return { candidateLoses: true, peersToSuppress: [] };
        }
        appendUniqueFacts(peersToSuppress, group.peersToSuppress);
    }
    const existing = findMatchable(memory, candidate.factKey);
    if (existing && !sameFactValue(existing, candidate.value)) {
        if (beats(candidate, existing)) {
            appendUniqueFacts(peersToSuppress, [existing]);
        } else {
            return { candidateLoses: true, peersToSuppress: [] };
        }
    }
    return { candidateLoses: false, peersToSuppress };
}

function resolveGroup(
    candidate: WorkingFact,
    peers: WorkingFact[],
): { candidateLoses: boolean; peersToSuppress: WorkingFact[] } {
    for (const peer of peers) {
        if (!beats(candidate, peer)) {
            return { candidateLoses: true, peersToSuppress: [] };
        }
    }
    return { candidateLoses: false, peersToSuppress: peers };
}

function appendUniqueFacts(target: WorkingFact[], extra: WorkingFact[]): void {
    for (const fact of extra) {
        if (!target.includes(fact)) {
            target.push(fact);
        }
    }
}

function beats(left: WorkingFact, right: WorkingFact): boolean {
    if (left.salience !== right.salience) {
        return left.salience > right.salience;
    }
    if (left.createdAt !== right.createdAt) {
        return left.createdAt < right.createdAt;
    }
    return left.id < right.id;
}

function suppressFact(args: {
    memory: WorkingFact[];
    fact: WorkingFact;
    passNo: number;
    trace: TraceLog;
}): void {
    args.fact.state = FACT_STATES.SUPPRESSED;
    args.trace.add({
        phase: TRACE_PHASES.DERIVE,
        eventType: TRACE_EVENT_TYPES.FACT_SUPPRESSED,
        passNo: args.passNo,
        ruleId: args.fact.ruleId,
        ruleName: args.fact.ruleName,
        factKey: args.fact.factKey,
        detail: { value: args.fact.value },
    });
    invalidateDependents(args.memory, args.fact.factKey, args.passNo, args.trace);
}

function invalidateDependents(
    memory: WorkingFact[],
    factKey: string,
    passNo: number,
    trace: TraceLog,
): void {
    for (const fact of memory) {
        if (!isMatchable(fact)) {
            continue;
        }
        if (fact.sourceType !== FACT_SOURCE_TYPES.DERIVED) {
            continue;
        }
        if (!listHas(fact.supportingFacts, factKey)) {
            continue;
        }
        fact.state = FACT_STATES.INVALIDATED;
        trace.add({
            phase: TRACE_PHASES.DERIVE,
            eventType: TRACE_EVENT_TYPES.FACT_INVALIDATED,
            passNo,
            ruleId: fact.ruleId,
            ruleName: fact.ruleName,
            factKey: fact.factKey,
            detail: { lostSupport: factKey },
        });
        invalidateDependents(memory, fact.factKey, passNo, trace);
    }
}

function reviveSupportedFacts(
    memory: WorkingFact[],
    passNo: number,
    trace: TraceLog,
): void {
    let revived = true;
    while (revived) {
        revived = false;
        for (const fact of memory) {
            if (fact.state !== FACT_STATES.INVALIDATED) {
                continue;
            }
            if (
                !supportIsActive({
                    facts: memory,
                    supportingFacts: fact.supportingFacts,
                })
            ) {
                continue;
            }
            if (findMatchable(memory, fact.factKey)) {
                continue;
            }
            fact.state = FACT_STATES.REVIVED;
            revived = true;
            trace.add({
                phase: TRACE_PHASES.DERIVE,
                eventType: TRACE_EVENT_TYPES.FACT_REVIVED,
                passNo,
                ruleId: fact.ruleId,
                ruleName: fact.ruleName,
                factKey: fact.factKey,
                detail: { value: fact.value },
            });
        }
    }
}

function fireFlags(args: {
    facts: FactMap;
    rules: EngineRule[];
    trace: TraceLog;
}): EngineFlag[] {
    const flags: EngineFlag[] = [];
    const flagRules = rulesOfType(args.rules, RULE_TYPES.FLAG);
    for (const rule of flagRules) {
        const matched = matchConditions({
            conditions: rule.conditions,
            facts: args.facts,
        });
        if (!matched || rule.event.type !== EVENT_TYPES.ADD_FLAG) {
            args.trace.add({
                phase: TRACE_PHASES.FLAG,
                eventType: TRACE_EVENT_TYPES.RULE_SKIPPED,
                ruleId: rule.id,
                ruleName: rule.name,
                detail: { reason: 'conditions_not_met' },
            });
            continue;
        }
        args.trace.add({
            phase: TRACE_PHASES.FLAG,
            eventType: TRACE_EVENT_TYPES.RULE_MATCHED,
            ruleId: rule.id,
            ruleName: rule.name,
            detail: { matchedFacts: matchedFacts(rule, args.facts) },
        });
        const flag: EngineFlag = {
            code: rule.event.params.code,
            severity: rule.event.params.severity,
            message: rule.event.params.message,
            ruleId: rule.id,
            ruleName: rule.name,
            supportingFacts: collectFactKeys(rule.conditions),
        };
        flags.push(flag);
        args.trace.add({
            phase: TRACE_PHASES.FLAG,
            eventType: TRACE_EVENT_TYPES.FLAG_ADDED,
            ruleId: rule.id,
            ruleName: rule.name,
            detail: { code: flag.code, severity: flag.severity },
        });
    }
    return flags;
}

function fireRecommendations(args: {
    facts: FactMap;
    rules: EngineRule[];
    settings: PackSettings;
    trace: TraceLog;
}): EngineRecommendation[] {
    const recommendations: EngineRecommendation[] = [];
    const recommendationRules = rulesOfType(
        args.rules,
        RULE_TYPES.RECOMMENDATION,
    );
    for (const rule of recommendationRules) {
        const matched = matchConditions({
            conditions: rule.conditions,
            facts: args.facts,
        });
        if (!matched || rule.event.type !== EVENT_TYPES.ADD_RECOMMENDATION) {
            args.trace.add({
                phase: TRACE_PHASES.RECOMMEND,
                eventType: TRACE_EVENT_TYPES.RULE_SKIPPED,
                ruleId: rule.id,
                ruleName: rule.name,
                detail: { reason: 'conditions_not_met' },
            });
            continue;
        }
        args.trace.add({
            phase: TRACE_PHASES.RECOMMEND,
            eventType: TRACE_EVENT_TYPES.RULE_MATCHED,
            ruleId: rule.id,
            ruleName: rule.name,
            detail: { matchedFacts: matchedFacts(rule, args.facts) },
        });
        const recommendation: EngineRecommendation = {
            code: rule.event.params.code,
            title: rule.event.params.title,
            category: rule.event.params.category ?? null,
            priority: rule.event.params.priority ?? rule.priority,
            rank: null,
            reason: rule.event.params.reason ?? null,
            payload: rule.event.params.payload ?? null,
            ruleId: rule.id,
            ruleName: rule.name,
            salience: resolvedSalience({
                salience: rule.salience,
                priority: rule.priority,
                salienceBase: ENGINE_DEFAULTS.SALIENCE_BASE,
            }),
            contradictionGroup: rule.contradictionGroup,
            supportingFacts: collectFactKeys(rule.conditions),
            status: RECOMMENDATION_STATUS.ACTIVE,
        };
        recommendations.push(recommendation);
        args.trace.add({
            phase: TRACE_PHASES.RECOMMEND,
            eventType: TRACE_EVENT_TYPES.RECOMMENDATION_ADDED,
            ruleId: rule.id,
            ruleName: rule.name,
            recommendationCode: recommendation.code,
            detail: {
                priority: recommendation.priority,
                supportingFacts: recommendation.supportingFacts,
            },
        });
    }
    return recommendations;
}

function recordRanking(
    recommendations: EngineRecommendation[],
    trace: TraceLog,
): void {
    for (const item of recommendations) {
        if (item.status === RECOMMENDATION_STATUS.SUPPRESSED) {
            trace.add({
                phase: TRACE_PHASES.RANK,
                eventType: TRACE_EVENT_TYPES.RECOMMENDATION_SUPPRESSED,
                ruleId: item.ruleId,
                ruleName: item.ruleName,
                recommendationCode: item.code,
                detail: { code: item.code },
            });
        }
        if (item.status === RECOMMENDATION_STATUS.CAPPED) {
            trace.add({
                phase: TRACE_PHASES.RANK,
                eventType: TRACE_EVENT_TYPES.RECOMMENDATION_CAPPED,
                ruleId: item.ruleId,
                ruleName: item.ruleName,
                recommendationCode: item.code,
                detail: { code: item.code },
            });
        }
        if (item.rank != null) {
            trace.add({
                phase: TRACE_PHASES.RANK,
                eventType: TRACE_EVENT_TYPES.RANK_ASSIGNED,
                ruleId: item.ruleId,
                ruleName: item.ruleName,
                recommendationCode: item.code,
                detail: { rank: item.rank, priority: item.priority },
            });
        }
    }
}

function rulesOfType(rules: EngineRule[], type: EngineRule['type']): EngineRule[] {
    const kept: EngineRule[] = [];
    for (const rule of rules) {
        if (rule.type === type) {
            kept.push(rule);
        }
    }
    return kept;
}

function matchedFacts(rule: EngineRule, facts: FactMap): FactMap {
    const matched: FactMap = {};
    const keys = collectFactKeys(rule.conditions);
    for (const key of keys) {
        if (Object.prototype.hasOwnProperty.call(facts, key)) {
            matched[key] = facts[key];
        }
    }
    return matched;
}

function collectJustifications(memory: WorkingFact[]): Justification[] {
    const justifications: Justification[] = [];
    for (const fact of memory) {
        if (fact.sourceType !== FACT_SOURCE_TYPES.DERIVED) {
            continue;
        }
        if (!isMatchable(fact)) {
            continue;
        }
        justifications.push({
            fact: fact.factKey,
            value: fact.value,
            ruleId: fact.ruleId,
            ruleName: fact.ruleName,
            supportingFacts: fact.supportingFacts,
        });
    }
    return justifications;
}

function countActiveRecommendations(
    recommendations: EngineRecommendation[],
): number {
    let count = 0;
    for (const item of recommendations) {
        if (item.status === RECOMMENDATION_STATUS.ACTIVE) {
            count += 1;
        }
    }
    return count;
}

function listHas(list: string[], value: string): boolean {
    for (const item of list) {
        if (item === value) {
            return true;
        }
    }
    return false;
}

function failedResult(args: {
    inputFacts: FactMap;
    memory: WorkingFact[];
    traces: EngineRunResult['traces'];
    passCount: number;
    rulesLoaded: number;
    rulesMatched: number;
}): EngineRunResult {
    return {
        status: 'failed',
        errorCode: ENGINE_ERROR_CODES.INFERENCE_MAX_PASSES,
        errorMessage: 'Inference did not reach a fixpoint',
        inputFacts: args.inputFacts,
        closedFacts: closedFactMap(args.memory),
        derivedFacts: derivedFactMap(args.memory),
        workingFacts: args.memory,
        justifications: collectJustifications(args.memory),
        flags: [],
        recommendations: [],
        traces: args.traces,
        passCount: args.passCount,
        rulesLoaded: args.rulesLoaded,
        rulesMatched: args.rulesMatched,
    };
}

export { filterRules, runRuleEngine };
