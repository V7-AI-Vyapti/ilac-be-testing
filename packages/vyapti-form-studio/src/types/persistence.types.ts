import type {
    AnswerRow,
    FormStatus,
    ProgressRow,
    SortOrder,
    StudioForm,
} from './studio.types.js';

type PageResult<T> = {
    rows: T[];
    total: number;
};

type FormListArgs = {
    search: string | null;
    status: FormStatus | null;
    skip: number;
    take: number;
    sortBy: 'formKey' | 'title' | 'status' | 'version';
    sortOrder: SortOrder;
};

type FormStudioPersistenceAdapter = {
    listForms(args: FormListArgs): Promise<PageResult<StudioForm>>;
    findForm(args: { formKey: string }): Promise<StudioForm | null>;
    createForm(args: { form: StudioForm }): Promise<StudioForm>;
    saveForm(args: { form: StudioForm }): Promise<StudioForm>;
    listAnswers(args: {
        userId: string;
        formKey: string;
    }): Promise<AnswerRow[]>;
    saveAnswer(args: { row: AnswerRow }): Promise<AnswerRow>;
    findProgress(args: {
        userId: string;
        formKey: string;
    }): Promise<ProgressRow | null>;
    saveProgress(args: { row: ProgressRow }): Promise<ProgressRow>;
};

export type { FormListArgs, FormStudioPersistenceAdapter, PageResult };
