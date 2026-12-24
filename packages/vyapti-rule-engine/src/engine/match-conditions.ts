import type { ConditionNode, FactMap, RuleOperator } from '../types/engine.types.js';
import {
    asList,
    asNumber,
    isEmptyValue,
    valuesEqual,
} from './values.js';

function matchConditions(args: {
    conditions: ConditionNode;
    facts: FactMap;
}): boolean {
    return matchNode(args.conditions, args.facts);
}

function matchNode(node: ConditionNode, facts: FactMap): boolean {
    if (node.all) {
        return matchAll(node.all, facts);
    }
    if (node.any) {
        return matchAny(node.any, facts);
    }
    if (node.fact && node.operator) {
        return matchLeaf({
            fact: node.fact,
            operator: node.operator,
            value: node.value,
            facts,
        });
    }
    return false;
}

function matchAll(nodes: ConditionNode[], facts: FactMap): boolean {
    for (const node of nodes) {
        if (!matchNode(node, facts)) {
            return false;
        }
    }
    return nodes.length > 0;
}

function matchAny(nodes: ConditionNode[], facts: FactMap): boolean {
    for (const node of nodes) {
        if (matchNode(node, facts)) {
            return true;
        }
    }
    return false;
}

function matchLeaf(args: {
    fact: string;
    operator: RuleOperator;
    value: unknown;
    facts: FactMap;
}): boolean {
    const present = Object.prototype.hasOwnProperty.call(args.facts, args.fact);
    const current = present ? args.facts[args.fact] : undefined;

    if (args.operator === 'empty') {
        return !present || isEmptyValue(current);
    }
    if (args.operator === 'notEmpty') {
        return present && !isEmptyValue(current);
    }
    if (!present) {
        return false;
    }
    if (args.operator === 'equal') {
        return valuesEqual(current, args.value);
    }
    if (args.operator === 'notEqual') {
        return !valuesEqual(current, args.value);
    }
    if (args.operator === 'in') {
        return listContains(asList(args.value), current);
    }
    if (args.operator === 'notIn') {
        return !listContains(asList(args.value), current);
    }
    if (args.operator === 'contains') {
        return containsValue(current, args.value);
    }
    if (args.operator === 'doesNotContain') {
        return !containsValue(current, args.value);
    }
    if (args.operator === 'lessThan') {
        return compareNumbers(current, args.value, isLessThan);
    }
    if (args.operator === 'lessThanInclusive') {
        return compareNumbers(current, args.value, isLessThanInclusive);
    }
    if (args.operator === 'greaterThan') {
        return compareNumbers(current, args.value, isGreaterThan);
    }
    if (args.operator === 'greaterThanInclusive') {
        return compareNumbers(current, args.value, isGreaterThanInclusive);
    }
    if (args.operator === 'startsWith') {
        return String(current).startsWith(String(args.value ?? ''));
    }
    if (args.operator === 'endsWith') {
        return String(current).endsWith(String(args.value ?? ''));
    }
    if (args.operator === 'matchesRegex') {
        return matchesRegex(current, args.value);
    }
    return false;
}

function listContains(list: unknown[], value: unknown): boolean {
    for (const item of list) {
        if (valuesEqual(item, value)) {
            return true;
        }
    }
    return false;
}

function containsValue(current: unknown, expected: unknown): boolean {
    if (Array.isArray(current)) {
        return listContains(current, expected);
    }
    if (typeof current === 'string') {
        return current.includes(String(expected ?? ''));
    }
    return false;
}

function compareNumbers(
    left: unknown,
    right: unknown,
    compare: (leftNumber: number, rightNumber: number) => boolean,
): boolean {
    const leftNumber = asNumber(left);
    const rightNumber = asNumber(right);
    if (leftNumber == null || rightNumber == null) {
        return false;
    }
    return compare(leftNumber, rightNumber);
}

function isLessThan(leftNumber: number, rightNumber: number): boolean {
    return leftNumber < rightNumber;
}

function isLessThanInclusive(leftNumber: number, rightNumber: number): boolean {
    return leftNumber <= rightNumber;
}

function isGreaterThan(leftNumber: number, rightNumber: number): boolean {
    return leftNumber > rightNumber;
}

function isGreaterThanInclusive(
    leftNumber: number,
    rightNumber: number,
): boolean {
    return leftNumber >= rightNumber;
}

function matchesRegex(current: unknown, pattern: unknown): boolean {
    if (typeof pattern !== 'string') {
        return false;
    }
    try {
        return new RegExp(pattern).test(String(current));
    } catch {
        return false;
    }
}

function collectFactKeys(node: ConditionNode): string[] {
    const keys: string[] = [];
    collectFactKeysInto(node, keys);
    return keys;
}

function collectFactKeysInto(node: ConditionNode, keys: string[]): void {
    if (node.all) {
        for (const child of node.all) {
            collectFactKeysInto(child, keys);
        }
    }
    if (node.any) {
        for (const child of node.any) {
            collectFactKeysInto(child, keys);
        }
    }
    if (node.fact) {
        keys.push(node.fact);
    }
}

function hasDisjunction(node: ConditionNode): boolean {
    if (node.any && node.any.length > 0) {
        return true;
    }
    if (node.all) {
        for (const child of node.all) {
            if (hasDisjunction(child)) {
                return true;
            }
        }
    }
    return false;
}

function collectOperators(node: ConditionNode): string[] {
    const operators: string[] = [];
    collectOperatorsInto(node, operators);
    return operators;
}

function collectOperatorsInto(node: ConditionNode, operators: string[]): void {
    if (node.all) {
        for (const child of node.all) {
            collectOperatorsInto(child, operators);
        }
    }
    if (node.any) {
        for (const child of node.any) {
            collectOperatorsInto(child, operators);
        }
    }
    if (node.operator) {
        operators.push(node.operator);
    }
}

export {
    collectFactKeys,
    collectOperators,
    hasDisjunction,
    matchConditions,
};
