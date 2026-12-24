import type { AnswerMap, AnswerRow } from '../types/studio.types.js';

function answersFromRows(rows: AnswerRow[]): AnswerMap {
    const answers: AnswerMap = {};
    for (const row of rows) {
        answers[row.fieldKey] = row.value;
    }
    return answers;
}

export { answersFromRows };
