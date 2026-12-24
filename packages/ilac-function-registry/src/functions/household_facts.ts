import type { FactMap } from '@vyapti/rule-engine';
import { readId, readText, type Row } from './rows.js';

const INCOME_LIMIT = 15000;

function yesNo(value: string): string {
    return value.toLowerCase() === 'yes' ? 'yes' : 'no';
}

function firstNumber(value: string): number {
    const match = value.replace(/,/g, '').match(/\d+/);

    if (!match) {
        return 0;
    }

    return Number(match[0]);
}

function incomeBelowLimit(monthlyIncome: string): string {
    const amount = firstNumber(monthlyIncome);

    if (amount <= 0) {
        return 'no';
    }

    return amount <= INCOME_LIMIT ? 'yes' : 'no';
}

function classNumber(education: string): number {
    const match = education.match(/(\d+)/);

    if (!match) {
        return 0;
    }

    return Number(match[1]);
}

function findDependent(
    dependents: Row[],
    relationship: string,
): Row | undefined {
    for (const dependent of dependents) {
        if (readText(dependent, 'relationship') === relationship) {
            return dependent;
        }
    }

    return undefined;
}

function findDependentsByRelationship(
    dependents: Row[],
    relationship: string,
): Row[] {
    const matches: Row[] = [];

    for (const dependent of dependents) {
        if (readText(dependent, 'relationship') === relationship) {
            matches.push(dependent);
        }
    }

    return matches;
}

function maxClassNumber(dependents: Row[]): number {
    let highest = 0;

    for (const dependent of dependents) {
        const parsed = classNumber(readText(dependent, 'education'));

        if (parsed > highest) {
            highest = parsed;
        }
    }

    return highest;
}

function residentAp(member: Row | undefined): string {
    if (!member) {
        return 'no';
    }

    return 'yes';
}

function buildHouseholdFacts(
    worker: Row,
    dependents: Row[],
): FactMap {
    const wife =
        findDependent(dependents, 'Wife') ??
        findDependent(dependents, 'Spouse');
    const daughters = findDependentsByRelationship(dependents, 'Daughter');
    const sons = findDependentsByRelationship(dependents, 'Son');
    const mother = findDependent(dependents, 'Mother');

    return {
        worker_bocw_registered:
            readText(worker, 'bocw_registration_no').length > 0 ? 'yes' : 'no',
        worker_on_eshram: 'no',
        worker_age: readId(worker, 'age'),
        worker_trade: readText(worker, 'trade'),
        income_below_15000: incomeBelowLimit(
            readText(worker, 'monthly_income'),
        ),
        bank_account: yesNo(readText(worker, 'bank_account')),
        health_cover: readText(worker, 'health_cover'),
        house_type: readText(worker, 'house_type'),
        ration_card: readText(worker, 'ration_card'),
        wife_present: wife ? 'yes' : 'no',
        wife_resident_ap: residentAp(wife),
        children_in_school: readText(worker, 'children_in_school'),
        daughter_present: daughters.length > 0 ? 'yes' : 'no',
        daughter_class: maxClassNumber(daughters),
        daughter_resident_ap: residentAp(daughters[0]),
        son_present: sons.length > 0 ? 'yes' : 'no',
        son_class: maxClassNumber(sons),
        mother_added: mother ? 'yes' : 'no',
        mother_widow: mother ? yesNo(readText(mother, 'is_widow')) : 'no',
        mother_age: mother ? readId(mother, 'age') : 0,
        mother_has_pension: mother
            ? yesNo(readText(mother, 'has_pension'))
            : 'no',
    };
}

export { buildHouseholdFacts };
