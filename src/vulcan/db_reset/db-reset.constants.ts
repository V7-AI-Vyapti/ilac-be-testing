const DB_RESET_MESSAGES = {
    RESET_OK: 'Database reset',
    RESET_IN_PROGRESS: 'Database reset is already running',
} as const;

const FIXTURE_FILE_EXTENSION = '.json';

export { DB_RESET_MESSAGES, FIXTURE_FILE_EXTENSION };
