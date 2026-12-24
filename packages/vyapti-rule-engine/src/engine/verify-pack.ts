import {
    EVENT_TYPES,
    RULE_OPERATORS,
    RULE_TYPES,
} from '../rule-engine.constants.js';
import type {
    EngineRule,
    FactCatalogEntry,
    VerifyIssue,
    VerifyPackResult,
} from '../types/engine.types.js';
import {
    collectFactKeys,
    collectOperators,
    hasDisjunction,
} from './match-conditions.js';
import { valuesEqual } from './values.js';

function verifyRulePack(args: {
    rules: EngineRule[];
    facts: FactCatalogEntry[];
    scopeKey?: string | null;
    scopeStep?: string | null;
    failOnWarnings?: boolean;
}): VerifyPackResult {
    const issues: VerifyIssue[] = [];
    const rules = filterScopedRules(args);
    checkUniqueNames(rules, issues);
    for (const rule of rules) {
        checkSchema(rule, issues);
        if (rule.type === RULE_TYPES.FACT_DERIVATION) {
            checkHorn(rule, issues);
        }
        checkKnownOperators(rule, issues);
        checkKnownFacts({
            rule,
            rules,
            facts: args.facts,
            issues,
        });
    }
    checkCycles(rules, issues);
    checkValueConflicts(rules, issues);
    const errorCount = countSeverity(issues, 'error');
    const warningCount = countSeverity(issues, 'warning');
    const hornValid = !hasHornError(issues);
    const valid =
        errorCount === 0 &&
        (!args.failOnWarnings || warningCount === 0);
    return {
        valid,
        errorCount,
        warningCount,
        hornValid,
        issues,
    };
}

function filterScopedRules(args: {
    rules: EngineRule[];
    scopeKey?: string | null;
    scopeStep?: string | null;
}): EngineRule[] {
    const kept: EngineRule[] = [];
    for (const rule of args.rules) {
        if (rule.deletedAt) {
            continue;
        }
        if (args.scopeKey && rule.scopeKey !== args.scopeKey) {
            continue;
        }
        if (args.scopeStep && rule.scopeStep !== args.scopeStep) {
            continue;
        }
        kept.push(rule);
    }
    return kept;
}

function checkUniqueNames(rules: EngineRule[], issues: VerifyIssue[]): void {
    const seen = new Set<string>();
    for (const rule of rules) {
        if (seen.has(rule.name)) {
            issues.push({
                severity: 'error',
                code: 'DUPLICATE_RULE_NAME',
                ruleName: rule.name,
                message: 'Rule name must be unique in the pack',
            });
        }
        seen.add(rule.name);
    }
}

function checkSchema(rule: EngineRule, issues: VerifyIssue[]): void {
    if (!rule.scopeKey || !rule.scopeStep) {
        issues.push({
            severity: 'error',
            code: 'SCOPE_REQUIRED',
            ruleName: rule.name,
            message: 'scopeKey and scopeStep are required',
        });
    }
    if (!Number.isInteger(rule.priority) || rule.priority < 0) {
        issues.push({
            severity: 'error',
            code: 'INVALID_PRIORITY',
            ruleName: rule.name,
            message: 'priority must be an integer greater than or equal to 0',
        });
    }
    if (rule.type === RULE_TYPES.FACT_DERIVATION) {
        if (rule.event.type !== EVENT_TYPES.ADD_FACT) {
            issues.push({
                severity: 'error',
                code: 'HORN_NOT_SINGLE_CONCLUSION',
                ruleName: rule.name,
                message: 'FACT_DERIVATION may only use add-fact',
            });
        }
    }
    if (rule.type === RULE_TYPES.FLAG && rule.event.type !== EVENT_TYPES.ADD_FLAG) {
        issues.push({
            severity: 'error',
            code: 'INVALID_EVENT',
            ruleName: rule.name,
            message: 'FLAG may only use add-flag',
        });
    }
    if (
        rule.type === RULE_TYPES.RECOMMENDATION &&
        rule.event.type !== EVENT_TYPES.ADD_RECOMMENDATION
    ) {
        issues.push({
            severity: 'error',
            code: 'INVALID_EVENT',
            ruleName: rule.name,
            message: 'RECOMMENDATION may only use add-recommendation',
        });
    }
}

function checkHorn(rule: EngineRule, issues: VerifyIssue[]): void {
    if (hasDisjunction(rule.conditions)) {
        issues.push({
            severity: 'error',
            code: 'HORN_DISJUNCTIVE_CONDITIONS',
            ruleName: rule.name,
            message:
                'Horn clause requires pure conjunction in conditions (no any). Split OR into multiple rules.',
        });
    }
    if (rule.event.type !== EVENT_TYPES.ADD_FACT || !rule.event.params.fact) {
        issues.push({
            severity: 'error',
            code: 'HORN_NOT_SINGLE_CONCLUSION',
            ruleName: rule.name,
            message: 'Derivation rule must fire exactly one add-fact conclusion',
        });
    }
}

function checkKnownOperators(rule: EngineRule, issues: VerifyIssue[]): void {
    const allowed = new Set<string>(RULE_OPERATORS);
    const operators = collectOperators(rule.conditions);
    for (const operator of operators) {
        if (!allowed.has(operator)) {
            issues.push({
                severity: 'error',
                code: 'UNKNOWN_OPERATOR',
                ruleName: rule.name,
                message: `Unknown operator '${operator}'`,
            });
        }
    }
}

function checkKnownFacts(args: {
    rule: EngineRule;
    rules: EngineRule[];
    facts: FactCatalogEntry[];
    issues: VerifyIssue[];
}): void {
    if (args.facts.length === 0) {
        return;
    }
    const known = knownFactKeys(args);
    const used = collectFactKeys(args.rule.conditions);
    for (const key of used) {
        if (!known.has(key)) {
            args.issues.push({
                severity:
                    args.rule.type === RULE_TYPES.FACT_DERIVATION
                        ? 'error'
                        : 'warning',
                code: 'UNKNOWN_FACT',
                ruleName: args.rule.name,
                message: `Unknown fact '${key}'`,
            });
        }
    }
}

function knownFactKeys(args: {
    rule: EngineRule;
    rules: EngineRule[];
    facts: FactCatalogEntry[];
}): Set<string> {
    const known = new Set<string>();
    for (const fact of args.facts) {
        known.add(fact.factKey);
    }
    for (const rule of args.rules) {
        if (rule.type !== RULE_TYPES.FACT_DERIVATION) {
            continue;
        }
        if (rule.scopeKey !== args.rule.scopeKey) {
            continue;
        }
        if (rule.scopeStep !== args.rule.scopeStep) {
            continue;
        }
        if (rule.event.type === EVENT_TYPES.ADD_FACT) {
            known.add(rule.event.params.fact);
        }
    }
    return known;
}

function checkCycles(rules: EngineRule[], issues: VerifyIssue[]): void {
    const graph = new Map<string, string[]>();
    for (const rule of rules) {
        if (rule.type !== RULE_TYPES.FACT_DERIVATION) {
            continue;
        }
        if (rule.event.type !== EVENT_TYPES.ADD_FACT) {
            continue;
        }
        const head = rule.event.params.fact;
        const body = collectFactKeys(rule.conditions);
        const edges = graph.get(head) ?? [];
        for (const key of body) {
            edges.push(key);
        }
        graph.set(head, edges);
    }
    const visiting = new Set<string>();
    const visited = new Set<string>();
    for (const node of graph.keys()) {
        if (hasCycle(node, graph, visiting, visited)) {
            issues.push({
                severity: 'error',
                code: 'DERIVATION_CYCLE',
                ruleName: null,
                message: `Derivation cycle detected involving '${node}'`,
            });
            return;
        }
    }
}

function hasCycle(
    node: string,
    graph: Map<string, string[]>,
    visiting: Set<string>,
    visited: Set<string>,
): boolean {
    if (visiting.has(node)) {
        return true;
    }
    if (visited.has(node)) {
        return false;
    }
    visiting.add(node);
    const edges = graph.get(node) ?? [];
    for (const next of edges) {
        if (!graph.has(next)) {
            continue;
        }
        if (hasCycle(next, graph, visiting, visited)) {
            return true;
        }
    }
    visiting.delete(node);
    visited.add(node);
    return false;
}

function checkValueConflicts(rules: EngineRule[], issues: VerifyIssue[]): void {
    const heads: EngineRule[] = [];
    for (const rule of rules) {
        if (
            rule.type === RULE_TYPES.FACT_DERIVATION &&
            rule.event.type === EVENT_TYPES.ADD_FACT
        ) {
            heads.push(rule);
        }
    }
    for (let i = 0; i < heads.length; i += 1) {
        for (let j = i + 1; j < heads.length; j += 1) {
            const left = heads[i];
            const right = heads[j];
            if (left.scopeKey !== right.scopeKey || left.scopeStep !== right.scopeStep) {
                continue;
            }
            if (left.event.type !== EVENT_TYPES.ADD_FACT) {
                continue;
            }
            if (right.event.type !== EVENT_TYPES.ADD_FACT) {
                continue;
            }
            if (left.event.params.fact !== right.event.params.fact) {
                continue;
            }
            if (valuesEqual(left.event.params.value, right.event.params.value)) {
                continue;
            }
            if (left.contradictionGroup && left.contradictionGroup === right.contradictionGroup) {
                continue;
            }
            issues.push({
                severity: 'error',
                code: 'VALUE_CONFLICT',
                ruleName: left.name,
                message: `Rules '${left.name}' and '${right.name}' derive '${left.event.params.fact}' with incompatible values`,
            });
        }
    }
}

function countSeverity(
    issues: VerifyIssue[],
    severity: VerifyIssue['severity'],
): number {
    let count = 0;
    for (const issue of issues) {
        if (issue.severity === severity) {
            count += 1;
        }
    }
    return count;
}

function hasHornError(issues: VerifyIssue[]): boolean {
    for (const issue of issues) {
        if (
            issue.code === 'HORN_DISJUNCTIVE_CONDITIONS' ||
            issue.code === 'HORN_NOT_SINGLE_CONCLUSION'
        ) {
            return true;
        }
    }
    return false;
}

function splitDisjunctiveRules(rules: EngineRule[]): EngineRule[] {
    const next: EngineRule[] = [];
    for (const rule of rules) {
        if (
            rule.type !== RULE_TYPES.FACT_DERIVATION ||
            !rule.conditions.any ||
            rule.conditions.any.length === 0
        ) {
            next.push(rule);
            continue;
        }
        let index = 1;
        for (const branch of rule.conditions.any) {
            next.push({
                ...rule,
                id: `${rule.id}_or_${index}`,
                name: `${rule.name}_or_${index}`,
                conditions: branch.fact
                    ? { all: [branch] }
                    : branch,
            });
            index += 1;
        }
    }
    return next;
}

export { splitDisjunctiveRules, verifyRulePack };
