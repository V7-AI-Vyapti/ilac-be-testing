import type {
    AnswerRow,
    RuleEvaluation,
    StudioForm,
} from '../types/studio.types.js';
import { indexAnswers } from './index-answers.util.js';

function runtimeFields(args: {
    form: StudioForm;
    answers: AnswerRow[];
    evaluation: RuleEvaluation;
}) {
    const answersByKey = indexAnswers(args.answers);
    const fields = [];
    for (const field of args.form.fields) {
        if (!field.active) {
            continue;
        }
        const stored = answersByKey[field.fieldKey];
        const state = args.evaluation.fields[field.fieldKey];
        fields.push({
            fieldKey: field.fieldKey,
            label: field.label,
            inputType: field.inputType,
            help: field.help,
            placeholder: field.placeholder,
            options: field.options,
            uiHints: field.uiHints,
            sortOrder: field.sortOrder,
            response: stored
                ? { value: stored.value, answeredAt: stored.answeredAt }
                : null,
            visible: state?.visible ?? true,
            required: state?.required ?? field.required,
        });
    }
    return fields;
}

export { runtimeFields };
