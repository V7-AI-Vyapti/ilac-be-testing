import { Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bullmq';
import { fileIngestApiControllers } from '@available-tools/file-ingest-tools/file-ingest-api';
import {
    ImportPrivacyChoicesWorker,
    IMPORT_PRIVACY_CHOICES_QUEUE,
} from '@available-tools/file-ingest-tools/file-ingest-worker/import-privacy-choices-173.worker';
import {
    ImportWorkerUpdatesWorker,
    IMPORT_WORKER_UPDATES_QUEUE,
} from '@available-tools/file-ingest-tools/file-ingest-worker/import-worker-updates-172.worker';
import {
    ImportWorkerMessagesWorker,
    IMPORT_WORKER_MESSAGES_QUEUE,
} from '@available-tools/file-ingest-tools/file-ingest-worker/import-worker-messages-171.worker';
import {
    ImportWorkerDocumentsWorker,
    IMPORT_WORKER_DOCUMENTS_QUEUE,
} from '@available-tools/file-ingest-tools/file-ingest-worker/import-worker-documents-170.worker';
import {
    ImportStaffAssignmentsWorker,
    IMPORT_STAFF_ASSIGNMENTS_QUEUE,
} from '@available-tools/file-ingest-tools/file-ingest-worker/import-staff-assignments-169.worker';
import {
    ImportJourneyStepsWorker,
    IMPORT_JOURNEY_STEPS_QUEUE,
} from '@available-tools/file-ingest-tools/file-ingest-worker/import-journey-steps-168.worker';
import {
    ImportJourneysWorker,
    IMPORT_JOURNEYS_QUEUE,
} from '@available-tools/file-ingest-tools/file-ingest-worker/import-journeys-167.worker';
import {
    ImportAssessmentBatchesWorker,
    IMPORT_ASSESSMENT_BATCHES_QUEUE,
} from '@available-tools/file-ingest-tools/file-ingest-worker/import-assessment-batches-166.worker';
import {
    ImportAuditLogWorker,
    IMPORT_AUDIT_LOG_QUEUE,
} from '@available-tools/file-ingest-tools/file-ingest-worker/import-audit-log-165.worker';
import {
    ImportBocwEnrolmentsWorker,
    IMPORT_BOCW_ENROLMENTS_QUEUE,
} from '@available-tools/file-ingest-tools/file-ingest-worker/import-bocw-enrolments-164.worker';
import {
    ImportMisCounsellingWorker,
    IMPORT_MIS_COUNSELLING_QUEUE,
} from '@available-tools/file-ingest-tools/file-ingest-worker/import-mis-counselling-163.worker';
import {
    ImportMisPlacementsWorker,
    IMPORT_MIS_PLACEMENTS_QUEUE,
} from '@available-tools/file-ingest-tools/file-ingest-worker/import-mis-placements-162.worker';
import {
    ImportMisReferralsWorker,
    IMPORT_MIS_REFERRALS_QUEUE,
} from '@available-tools/file-ingest-tools/file-ingest-worker/import-mis-referrals-161.worker';
import {
    ImportMisDependentsWorker,
    IMPORT_MIS_DEPENDENTS_QUEUE,
} from '@available-tools/file-ingest-tools/file-ingest-worker/import-mis-dependents-160.worker';
import {
    ImportMisWorkersWorker,
    IMPORT_MIS_WORKERS_QUEUE,
} from '@available-tools/file-ingest-tools/file-ingest-worker/import-mis-workers-159.worker';
import {
    ImportSkillLinksWorker,
    IMPORT_SKILL_LINKS_QUEUE,
} from '@available-tools/file-ingest-tools/file-ingest-worker/import-skill-links-158.worker';
import {
    ImportQualificationsWorker,
    IMPORT_QUALIFICATIONS_QUEUE,
} from '@available-tools/file-ingest-tools/file-ingest-worker/import-qualifications-157.worker';
import {
    ImportJobMelasWorker,
    IMPORT_JOB_MELAS_QUEUE,
} from '@available-tools/file-ingest-tools/file-ingest-worker/import-job-melas-156.worker';
import {
    ImportEmployerDemandsWorker,
    IMPORT_EMPLOYER_DEMANDS_QUEUE,
} from '@available-tools/file-ingest-tools/file-ingest-worker/import-employer-demands-155.worker';
import {
    ImportWorksitesWorker,
    IMPORT_WORKSITES_QUEUE,
} from '@available-tools/file-ingest-tools/file-ingest-worker/import-worksites-154.worker';
import {
    ImportBocwRegisterWorker,
    IMPORT_BOCW_REGISTER_QUEUE,
} from '@available-tools/file-ingest-tools/file-ingest-worker/import-bocw-register-153.worker';
import {
    ImportDependentsWorker,
    IMPORT_DEPENDENTS_QUEUE,
} from '@available-tools/file-ingest-tools/file-ingest-worker/import-dependents-152.worker';
import {
    ImportWorkersWorker,
    IMPORT_WORKERS_QUEUE,
} from '@available-tools/file-ingest-tools/file-ingest-worker/import-workers-151.worker';
import {
    ImportJobRolesWorker,
    IMPORT_JOB_ROLES_QUEUE,
} from '@available-tools/file-ingest-tools/file-ingest-worker/import-job-roles-150.worker';
import {
    ImportSchemesWorker,
    IMPORT_SCHEMES_QUEUE,
} from '@available-tools/file-ingest-tools/file-ingest-worker/import-schemes-149.worker';

@Module({
    imports: [
        BullModule.forRoot({
            connection: {
                host: process.env.QUEUE_REDIS_HOST ?? '127.0.0.1',
                port: Number.parseInt(
                    process.env.QUEUE_REDIS_PORT ?? '6379',
                    10,
                ),
                username: process.env.QUEUE_REDIS_USERNAME || undefined,
                password: process.env.QUEUE_REDIS_PASSWORD || undefined,
                db: Number.parseInt(process.env.QUEUE_REDIS_DB ?? '0', 10),
                maxRetriesPerRequest: null,
            },
        }),
        BullModule.registerQueue({ name: IMPORT_PRIVACY_CHOICES_QUEUE }),
        BullModule.registerQueue({ name: IMPORT_WORKER_UPDATES_QUEUE }),
        BullModule.registerQueue({ name: IMPORT_WORKER_MESSAGES_QUEUE }),
        BullModule.registerQueue({ name: IMPORT_WORKER_DOCUMENTS_QUEUE }),
        BullModule.registerQueue({ name: IMPORT_STAFF_ASSIGNMENTS_QUEUE }),
        BullModule.registerQueue({ name: IMPORT_JOURNEY_STEPS_QUEUE }),
        BullModule.registerQueue({ name: IMPORT_JOURNEYS_QUEUE }),
        BullModule.registerQueue({ name: IMPORT_ASSESSMENT_BATCHES_QUEUE }),
        BullModule.registerQueue({ name: IMPORT_AUDIT_LOG_QUEUE }),
        BullModule.registerQueue({ name: IMPORT_BOCW_ENROLMENTS_QUEUE }),
        BullModule.registerQueue({ name: IMPORT_MIS_COUNSELLING_QUEUE }),
        BullModule.registerQueue({ name: IMPORT_MIS_PLACEMENTS_QUEUE }),
        BullModule.registerQueue({ name: IMPORT_MIS_REFERRALS_QUEUE }),
        BullModule.registerQueue({ name: IMPORT_MIS_DEPENDENTS_QUEUE }),
        BullModule.registerQueue({ name: IMPORT_MIS_WORKERS_QUEUE }),
        BullModule.registerQueue({ name: IMPORT_SKILL_LINKS_QUEUE }),
        BullModule.registerQueue({ name: IMPORT_QUALIFICATIONS_QUEUE }),
        BullModule.registerQueue({ name: IMPORT_JOB_MELAS_QUEUE }),
        BullModule.registerQueue({ name: IMPORT_EMPLOYER_DEMANDS_QUEUE }),
        BullModule.registerQueue({ name: IMPORT_WORKSITES_QUEUE }),
        BullModule.registerQueue({ name: IMPORT_BOCW_REGISTER_QUEUE }),
        BullModule.registerQueue({ name: IMPORT_DEPENDENTS_QUEUE }),
        BullModule.registerQueue({ name: IMPORT_WORKERS_QUEUE }),
        BullModule.registerQueue({ name: IMPORT_JOB_ROLES_QUEUE }),
        BullModule.registerQueue({ name: IMPORT_SCHEMES_QUEUE }),
    ],
    controllers: [...fileIngestApiControllers],
    providers: [
        ImportPrivacyChoicesWorker,
        ImportWorkerUpdatesWorker,
        ImportWorkerMessagesWorker,
        ImportWorkerDocumentsWorker,
        ImportStaffAssignmentsWorker,
        ImportJourneyStepsWorker,
        ImportJourneysWorker,
        ImportAssessmentBatchesWorker,
        ImportAuditLogWorker,
        ImportBocwEnrolmentsWorker,
        ImportMisCounsellingWorker,
        ImportMisPlacementsWorker,
        ImportMisReferralsWorker,
        ImportMisDependentsWorker,
        ImportMisWorkersWorker,
        ImportSkillLinksWorker,
        ImportQualificationsWorker,
        ImportJobMelasWorker,
        ImportEmployerDemandsWorker,
        ImportWorksitesWorker,
        ImportBocwRegisterWorker,
        ImportDependentsWorker,
        ImportWorkersWorker,
        ImportJobRolesWorker,
        ImportSchemesWorker,
    ],
    exports: [],
})
export class FileIngestToolsModule {}
