import type { AnswerRow } from '../types/studio.types.js';

function indexAnswers(rows: AnswerRow[]): Record<string, AnswerRow> {
    const index: Record<string, AnswerRow> = {};
    for (const row of rows) {
        index[row.fieldKey] = row;
    }
    return index;
}

export { indexAnswers };
