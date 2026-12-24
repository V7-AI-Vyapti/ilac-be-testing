import type { DataSource } from 'typeorm';
import {
    counsellingOrThrow,
    readFkId,
    subjectOfWorkerOrThrow,
} from './counselling_case.js';
import { loadRows, readId, readText, type Row } from './rows.js';

function splitFacts(value: string): string[] {
    const items: string[] = [];

    for (const part of value.split(',')) {
        const text = part.trim();

        if (text) {
            items.push(text);
        }
    }

    return items;
}

function qualificationByCode(rows: Row[], code: string): Row | undefined {
    for (const row of rows) {
        if (readText(row, 'qualification_code') === code) {
            return row;
        }
    }

    return undefined;
}

function matchStartRule(args: {
    rules: Row[];
    candidateKind: string;
    education: string;
    trade: string;
}): string {
    for (const rule of args.rules) {
        if (readText(rule, 'candidate_kind') !== args.candidateKind) {
            continue;
        }

        const education = readText(rule, 'education');
        const trade = readText(rule, 'trade');

        if (education && education !== args.education) {
            continue;
        }

        if (trade && trade !== args.trade) {
            continue;
        }

        return readText(rule, 'from_code');
    }

    return '';
}

function matchGoalRule(args: { rules: Row[]; interests: string }): string {
    const interests = splitFacts(args.interests);

    for (const rule of args.rules) {
        const interest = readText(rule, 'interest');

        for (const item of interests) {
            if (item === interest) {
                return readText(rule, 'to_code');
            }
        }
    }

    return '';
}

async function loadPathwayContext(args: {
    dataSource: DataSource;
    counsellingId: number;
}): Promise<Row> {
    const counselling = await counsellingOrThrow({
        dataSource: args.dataSource,
        counsellingId: args.counsellingId,
    });
    const workerId = readFkId(counselling, 'worker_id');
    const dependentId = readFkId(counselling, 'dependent_id');
    const subject = await subjectOfWorkerOrThrow({
        dataSource: args.dataSource,
        workerId,
        dependentId,
    });
    const qualifications = await loadRows(args.dataSource, 'qualification');
    const startRules = await loadRows(args.dataSource, 'pathway_start_rule');
    const goalRules = await loadRows(args.dataSource, 'pathway_goal_rule');
    const candidateKind = dependentId > 0 ? 'dependent' : 'worker';
    const education = subject.education;
    const trade = readText(subject.worker, 'trade');
    const experience = readText(subject.worker, 'experience');
    const interests = readText(counselling, 'interests');
    const constraints = readText(counselling, 'constraints');
    const storedFrom = readText(counselling, 'from_code');
    const storedTo = readText(counselling, 'to_code');
    const fromCode =
        storedFrom ||
        matchStartRule({
            rules: startRules,
            candidateKind,
            education,
            trade,
        });
    const toCode =
        storedTo || matchGoalRule({ rules: goalRules, interests });
    const fromQual = qualificationByCode(qualifications, fromCode);
    const toQual = qualificationByCode(qualifications, toCode);
    const missing: string[] = [];

    if (!education) {
        missing.push('education');
    }

    if (!interests) {
        missing.push('interests');
    }

    if (!fromCode) {
        missing.push('from_code');
    }

    if (!toCode) {
        missing.push('to_code');
    }

    const catalogue: Row[] = [];

    for (const row of qualifications) {
        catalogue.push({
            qualification_code: readText(row, 'qualification_code'),
            name: readText(row, 'name'),
            nsqf_level: readId(row, 'nsqf_level'),
        });
    }

    return {
        counselling_id: args.counsellingId,
        case_code: readText(counselling, 'case_code'),
        candidate_kind: candidateKind,
        candidate_name: subject.subjectName,
        age: subject.age,
        education,
        trade: candidateKind === 'worker' ? trade : '',
        experience: candidateKind === 'worker' ? experience : '',
        district: readText(subject.worker, 'district'),
        interests,
        constraints,
        from_code: fromCode,
        from_name: fromQual ? readText(fromQual, 'name') : '',
        to_code: toCode,
        to_name: toQual ? readText(toQual, 'name') : '',
        missing_facts: missing,
        qualifications: catalogue,
    };
}

export { loadPathwayContext, qualificationByCode };
