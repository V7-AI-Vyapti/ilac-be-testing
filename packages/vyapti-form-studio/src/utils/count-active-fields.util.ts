import type { StudioForm } from '../types/studio.types.js';

function countActiveFields(form: StudioForm): number {
    let count = 0;
    for (const field of form.fields) {
        if (field.active) {
            count += 1;
        }
    }
    return count;
}

export { countActiveFields };
