import { Module } from '@nestjs/common';
import { FileIngestToolsModule } from '@available-tools/file-ingest-tools/file-ingest-tools.module';
import { WorkerQueueInfrastructureModule } from '../../workers/worker-queue-infrastructure.module';

/**
 * File-ingest BullMQ processors (codegen):
 * - ImportPrivacyChoicesWorker → available-tools/file-ingest-tools/file-ingest-worker/import-privacy-choices-173.worker.ts
 * - ImportWorkerUpdatesWorker → available-tools/file-ingest-tools/file-ingest-worker/import-worker-updates-172.worker.ts
 * - ImportWorkerMessagesWorker → available-tools/file-ingest-tools/file-ingest-worker/import-worker-messages-171.worker.ts
 * - ImportWorkerDocumentsWorker → available-tools/file-ingest-tools/file-ingest-worker/import-worker-documents-170.worker.ts
 * - ImportStaffAssignmentsWorker → available-tools/file-ingest-tools/file-ingest-worker/import-staff-assignments-169.worker.ts
 * - ImportJourneyStepsWorker → available-tools/file-ingest-tools/file-ingest-worker/import-journey-steps-168.worker.ts
 * - ImportJourneysWorker → available-tools/file-ingest-tools/file-ingest-worker/import-journeys-167.worker.ts
 * - ImportAssessmentBatchesWorker → available-tools/file-ingest-tools/file-ingest-worker/import-assessment-batches-166.worker.ts
 * - ImportAuditLogWorker → available-tools/file-ingest-tools/file-ingest-worker/import-audit-log-165.worker.ts
 * - ImportBocwEnrolmentsWorker → available-tools/file-ingest-tools/file-ingest-worker/import-bocw-enrolments-164.worker.ts
 * - ImportMisCounsellingWorker → available-tools/file-ingest-tools/file-ingest-worker/import-mis-counselling-163.worker.ts
 * - ImportMisPlacementsWorker → available-tools/file-ingest-tools/file-ingest-worker/import-mis-placements-162.worker.ts
 * - ImportMisReferralsWorker → available-tools/file-ingest-tools/file-ingest-worker/import-mis-referrals-161.worker.ts
 * - ImportMisDependentsWorker → available-tools/file-ingest-tools/file-ingest-worker/import-mis-dependents-160.worker.ts
 * - ImportMisWorkersWorker → available-tools/file-ingest-tools/file-ingest-worker/import-mis-workers-159.worker.ts
 * - ImportSkillLinksWorker → available-tools/file-ingest-tools/file-ingest-worker/import-skill-links-158.worker.ts
 * - ImportQualificationsWorker → available-tools/file-ingest-tools/file-ingest-worker/import-qualifications-157.worker.ts
 * - ImportJobMelasWorker → available-tools/file-ingest-tools/file-ingest-worker/import-job-melas-156.worker.ts
 * - ImportEmployerDemandsWorker → available-tools/file-ingest-tools/file-ingest-worker/import-employer-demands-155.worker.ts
 * - ImportWorksitesWorker → available-tools/file-ingest-tools/file-ingest-worker/import-worksites-154.worker.ts
 * - ImportBocwRegisterWorker → available-tools/file-ingest-tools/file-ingest-worker/import-bocw-register-153.worker.ts
 * - ImportDependentsWorker → available-tools/file-ingest-tools/file-ingest-worker/import-dependents-152.worker.ts
 * - ImportWorkersWorker → available-tools/file-ingest-tools/file-ingest-worker/import-workers-151.worker.ts
 * - ImportJobRolesWorker → available-tools/file-ingest-tools/file-ingest-worker/import-job-roles-150.worker.ts
 * - ImportSchemesWorker → available-tools/file-ingest-tools/file-ingest-worker/import-schemes-149.worker.ts
 */

@Module({
    imports: [WorkerQueueInfrastructureModule, FileIngestToolsModule],
    providers: [],
    exports: [FileIngestToolsModule],
})
export class GeneratedFileIngestBackgroundWorkersModule {}
