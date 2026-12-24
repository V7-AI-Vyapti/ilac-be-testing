import { solveCsp } from '@vyapti/decision-engines';
import type { CspHardRule, CspInput } from '@vyapti/decision-engines';
import type { FunctionDefinition } from '@vyapti/core/function-library';
import {
    caseView,
    loadCounsellingRows,
    subjectNameForCase,
} from './counselling_case.js';
import {
    configurationIdOf,
    findEngineConfiguration,
    loadCapacities,
    loadConstraints,
} from './counselling_engine.js';
import { assembleScheduleConfig } from './read_counselling_schedule_config.js';
import {
    CONFIGURATION_CODE,
    remainingSlotsForCase,
    weekStartOf,
} from './counselling_slots.js';
import {
    RECORDS_RETURN,
    createRow,
    readId,
    readText,
    requireDataSource,
    type Row,
} from './rows.js';

const proposeCounsellingScheduleDefinition: FunctionDefinition = {
    function_name: 'propose_counselling_schedule',
    function_description:
        'Propose counselling slots for open referred cases. Confirm writes the timetable.',
    function_attributes: [
        { attribute_name: 'dataSource', attribute_data_type: 'object', order: 1 },
        {
            attribute_name: 'week_start',
            attribute_data_type: 'string',
            order: 2,
        },
    ],
    function_returns: RECORDS_RETURN,
    is_async: true,
};

function hardRulesFromConstraints(constraints: Row[]): CspHardRule[] {
    const rules: CspHardRule[] = [];

    for (const constraint of constraints) {
        if (constraint.enabled === false) {
            continue;
        }

        if (readText(constraint, 'hardness') === 'soft') {
            continue;
        }

        if (readText(constraint, 'kind') !== 'unavailable_owner') {
            continue;
        }

        const parameters =
            constraint.parameters &&
            typeof constraint.parameters === 'object' &&
            !Array.isArray(constraint.parameters)
                ? (constraint.parameters as Row)
                : {};
        rules.push({
            kind: 'unavailable_owner',
            owner: readText(parameters, 'owner'),
            value: readText(parameters, 'value'),
        });
    }

    return rules;
}

async function propose_counselling_schedule(args: {
    dataSource: unknown;
    week_start: unknown;
}): Promise<Row[]> {
    const dataSource = requireDataSource(args.dataSource);
    const assembled = await assembleScheduleConfig(dataSource);
    const weekStart =
        readText({ week_start: args.week_start }, 'week_start') ||
        weekStartOf(assembled);
    const cases = await loadCounsellingRows(dataSource);
    const variables: CspInput['variables'] = [];
    const capacityByValue: Record<string, number> = {};
    const valueOrder = assembled.value_order as string[];
    const defaultCapacity = readId(assembled, 'default_capacity') || 1;

    for (const slotId of valueOrder) {
        capacityByValue[slotId] = defaultCapacity;
    }

    const engine = await findEngineConfiguration({
        dataSource,
        code: CONFIGURATION_CODE,
    });
    const configurationId = engine ? configurationIdOf(engine) : '';
    const storedCapacities = configurationId
        ? await loadCapacities({ dataSource, configurationId })
        : [];

    for (const capacity of storedCapacities) {
        capacityByValue[readText(capacity, 'capacity_slot')] = readId(
            capacity,
            'capacity',
        );
    }

    const openCases: Row[] = [];

    for (const counselling of cases) {
        if (readText(counselling, 'status') !== 'referred') {
            continue;
        }

        if (readText(counselling, 'session_date')) {
            continue;
        }

        const computed = await remainingSlotsForCase({
            dataSource,
            counselling,
        });
        const allowedValues: string[] = [];

        for (const slot of computed.remaining) {
            allowedValues.push(slot.slot_id);
        }

        for (const booked of computed.booked) {
            capacityByValue[booked.slot_id] = 0;
        }

        const view = await caseView({ dataSource, counselling });
        variables.push({
            id: readText(counselling, 'case_code'),
            label: await subjectNameForCase({ dataSource, counselling }),
            owner: readText(counselling, 'counsellor_name'),
            allowedValues,
            predecessor: null,
        });
        openCases.push(view);
    }

    const constraints = configurationId
        ? await loadConstraints({ dataSource, configurationId })
        : [];
    const input: CspInput = {
        variables,
        valueOrder,
        resources: {
            ownerLimitPerValue:
                readId(assembled, 'owner_limit_per_value') || 1,
            capacityByValue,
        },
        hardRules: hardRulesFromConstraints(constraints),
    };
    const result =
        variables.length === 0
            ? {
                  feasible: false,
                  assignment: null,
                  reasons: [],
                  conflicts: [
                      {
                          rule: 'domain',
                          detail: 'no open referred case has a remaining slot',
                      },
                  ],
                  relaxation: null,
              }
            : solveCsp(input);
    const sessions: Row[] = [];

    if (result.feasible && result.assignment) {
        for (const counselling of openCases) {
            const caseCode = readText(counselling, 'case_code');
            const slotId = result.assignment[caseCode];

            if (!slotId) {
                continue;
            }

            const computed = await remainingSlotsForCase({
                dataSource,
                counselling,
            });

            for (const slot of computed.remaining) {
                if (slot.slot_id !== slotId) {
                    continue;
                }

                sessions.push({
                    counselling_id: readId(counselling, 'counselling_id'),
                    case_code: caseCode,
                    candidate_name: readText(counselling, 'candidate_name'),
                    slot_id: slotId,
                    session_date: slot.session_date,
                    session_time: slot.session_time,
                });
            }
        }
    }

    const created = await createRow(dataSource, 'counselling_schedule_run', {
        configuration_code: CONFIGURATION_CODE,
        week_start: weekStart,
        run_status: 'proposed',
        feasible: result.feasible ? 'yes' : 'no',
        assignment_json: JSON.stringify(result.assignment),
        sessions_json: JSON.stringify(sessions),
        reasons_json: JSON.stringify(result.reasons ?? []),
        conflicts_json: JSON.stringify(result.conflicts ?? []),
        relaxation_json: JSON.stringify(result.relaxation ?? null),
        payload_json: JSON.stringify(input),
        reject_reason: '',
    });

    return [
        {
            run_id: readId(created, 'counselling_schedule_run_id'),
            configuration_code: CONFIGURATION_CODE,
            run_status: 'proposed',
            feasible: result.feasible,
            assignment: result.assignment,
            sessions,
            reasons: result.reasons ?? [],
            conflicts: result.conflicts ?? [],
            relaxation: result.relaxation ?? null,
        },
    ];
}

export {
    propose_counselling_schedule,
    proposeCounsellingScheduleDefinition,
};
