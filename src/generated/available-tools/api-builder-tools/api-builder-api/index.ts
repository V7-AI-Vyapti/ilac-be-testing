import { ApplyStaffActionController } from '@available-tools/api-builder-tools/api-builder-api/staff/apply_staff_action.api';
import { AuthoriseTripController } from '@available-tools/api-builder-tools/api-builder-api/mela/authorise_trip.api';
import { CheckBocwController } from '@available-tools/api-builder-tools/api-builder-api/registration/check_bocw.api';
import { CloseReferralController } from '@available-tools/api-builder-tools/api-builder-api/referral/close_referral.api';
import { ConfirmBatchScheduleController } from '@available-tools/api-builder-tools/api-builder-api/schedule/confirm_batch_schedule.api';
import { ConfirmCounsellingScheduleController } from '@available-tools/api-builder-tools/api-builder-api/counselling/confirm_counselling_schedule.api';
import { ConfirmPathwayController } from '@available-tools/api-builder-tools/api-builder-api/counselling/confirm_pathway.api';
import { EscalateReferralController } from '@available-tools/api-builder-tools/api-builder-api/referral/escalate_referral.api';
import { ExportWorkerPrivacyController } from '@available-tools/api-builder-tools/api-builder-api/worker/export_worker_privacy.api';
import { FixDeficiencyController } from '@available-tools/api-builder-tools/api-builder-api/referral/fix_deficiency.api';
import { GetCurrentWorkerController } from '@available-tools/api-builder-tools/api-builder-api/worker/get_current_worker.api';
import { GetWorkerAvailabilityController } from '@available-tools/api-builder-tools/api-builder-api/worker/get_worker_availability.api';
import { GetWorkerConsentController } from '@available-tools/api-builder-tools/api-builder-api/worker/get_worker_consent.api';
import { GetWorkerCorrectionsController } from '@available-tools/api-builder-tools/api-builder-api/worker/get_worker_corrections.api';
import { GetWorkerCounsellingController } from '@available-tools/api-builder-tools/api-builder-api/worker/get_worker_counselling.api';
import { GetWorkerHelpController } from '@available-tools/api-builder-tools/api-builder-api/worker/get_worker_help.api';
import { GetWorkerHomeController } from '@available-tools/api-builder-tools/api-builder-api/worker/get_worker_home.api';
import { GetWorkerJobMelaController } from '@available-tools/api-builder-tools/api-builder-api/worker/get_worker_job_mela.api';
import { GetWorkerNavController } from '@available-tools/api-builder-tools/api-builder-api/worker/get_worker_nav.api';
import { GetWorkerOffersController } from '@available-tools/api-builder-tools/api-builder-api/worker/get_worker_offers.api';
import { GetWorkerPrivacyController } from '@available-tools/api-builder-tools/api-builder-api/worker/get_worker_privacy.api';
import { GetWorkerTrainingController } from '@available-tools/api-builder-tools/api-builder-api/worker/get_worker_training.api';
import { ListCounsellingCasesController } from '@available-tools/api-builder-tools/api-builder-api/counselling/list_counselling_cases.api';
import { ListWorkerDocumentsController } from '@available-tools/api-builder-tools/api-builder-api/worker/list_worker_documents.api';
import { ListWorkerFamilyController } from '@available-tools/api-builder-tools/api-builder-api/worker/list_worker_family.api';
import { ListWorkerFamilyRequestsController } from '@available-tools/api-builder-tools/api-builder-api/worker/list_worker_family_requests.api';
import { ListWorkerGrievancesController } from '@available-tools/api-builder-tools/api-builder-api/worker/list_worker_grievances.api';
import { ListWorkerHouseholdController } from '@available-tools/api-builder-tools/api-builder-api/worker/list_worker_household.api';
import { ListWorkerJobsController } from '@available-tools/api-builder-tools/api-builder-api/worker/list_worker_jobs.api';
import { ListWorkerMessagesController } from '@available-tools/api-builder-tools/api-builder-api/worker/list_worker_messages.api';
import { ListWorkerRequestsController } from '@available-tools/api-builder-tools/api-builder-api/worker/list_worker_requests.api';
import { ListWorkerSchemesController } from '@available-tools/api-builder-tools/api-builder-api/worker/list_worker_schemes.api';
import { ListWorkerUpdatesController } from '@available-tools/api-builder-tools/api-builder-api/worker/list_worker_updates.api';
import { MarkWorkerUpdatesController } from '@available-tools/api-builder-tools/api-builder-api/worker/mark_worker_updates.api';
import { MatchSchemesController } from '@available-tools/api-builder-tools/api-builder-api/registration/match_schemes.api';
import { ProposeBatchScheduleController } from '@available-tools/api-builder-tools/api-builder-api/schedule/propose_batch_schedule.api';
import { ProposeCounsellingScheduleController } from '@available-tools/api-builder-tools/api-builder-api/counselling/propose_counselling_schedule.api';
import { RaiseReferralController } from '@available-tools/api-builder-tools/api-builder-api/referral/raise_referral.api';
import { RaiseVocationalReferralController } from '@available-tools/api-builder-tools/api-builder-api/counselling/raise_vocational_referral.api';
import { ReadCounsellingPreferenceController } from '@available-tools/api-builder-tools/api-builder-api/counselling/read_counselling_preference.api';
import { ReadCounsellingScheduleConfigController } from '@available-tools/api-builder-tools/api-builder-api/counselling/read_counselling_schedule_config.api';
import { ReadCounsellingScheduleSlotsController } from '@available-tools/api-builder-tools/api-builder-api/counselling/read_counselling_schedule_slots.api';
import { ReadCounsellorAvailabilityController } from '@available-tools/api-builder-tools/api-builder-api/counselling/read_counsellor_availability.api';
import { ReadCounsellorHomeController } from '@available-tools/api-builder-tools/api-builder-api/counselling/read_counsellor_home.api';
import { ReadMisRecordsController } from '@available-tools/api-builder-tools/api-builder-api/mis/read_mis_records.api';
import { ReadPathwayConfigController } from '@available-tools/api-builder-tools/api-builder-api/counselling/read_pathway_config.api';
import { ReadPathwayContextController } from '@available-tools/api-builder-tools/api-builder-api/counselling/read_pathway_context.api';
import { ReadReferralClockConfigController } from '@available-tools/api-builder-tools/api-builder-api/referral/read_referral_clock_config.api';
import { ReadStaffHomeController } from '@available-tools/api-builder-tools/api-builder-api/staff/read_staff_home.api';
import { RecommendGoalsController } from '@available-tools/api-builder-tools/api-builder-api/registration/recommend_goals.api';
import { RecommendPathwayController } from '@available-tools/api-builder-tools/api-builder-api/counselling/recommend_pathway.api';
import { ReconcileTripLegController } from '@available-tools/api-builder-tools/api-builder-api/mela/reconcile_trip_leg.api';
import { RecordCounsellingFollowUpController } from '@available-tools/api-builder-tools/api-builder-api/counselling/record_counselling_follow_up.api';
import { RecordManualFallbackController } from '@available-tools/api-builder-tools/api-builder-api/referral/record_manual_fallback.api';
import { RecordMisAuditController } from '@available-tools/api-builder-tools/api-builder-api/mis/record_mis_audit.api';
import { RecordSpotOfferController } from '@available-tools/api-builder-tools/api-builder-api/mela/record_spot_offer.api';
import { RecordTrainingController } from '@available-tools/api-builder-tools/api-builder-api/mela/record_training.api';
import { ReferBocwEnrolmentController } from '@available-tools/api-builder-tools/api-builder-api/bocw/refer_bocw_enrolment.api';
import { ReferCounsellingController } from '@available-tools/api-builder-tools/api-builder-api/counselling/refer_counselling.api';
import { RegisterBocwEnrolmentController } from '@available-tools/api-builder-tools/api-builder-api/bocw/register_bocw_enrolment.api';
import { RegisterHouseholdController } from '@available-tools/api-builder-tools/api-builder-api/registration/register_household.api';
import { RegisterMelaController } from '@available-tools/api-builder-tools/api-builder-api/mela/register_mela.api';
import { RegisterWorkerJobMelaController } from '@available-tools/api-builder-tools/api-builder-api/worker/register_worker_job_mela.api';
import { RejectCounsellingScheduleController } from '@available-tools/api-builder-tools/api-builder-api/counselling/reject_counselling_schedule.api';
import { ResolveDuplicateController } from '@available-tools/api-builder-tools/api-builder-api/registration/resolve_duplicate.api';
import { ResolveSyncConflictController } from '@available-tools/api-builder-tools/api-builder-api/field/resolve_sync_conflict.api';
import { ReturnBocwEnrolmentController } from '@available-tools/api-builder-tools/api-builder-api/bocw/return_bocw_enrolment.api';
import { RunGovernedQueryController } from '@available-tools/api-builder-tools/api-builder-api/mis/run_governed_query.api';
import { RunMisSummaryController } from '@available-tools/api-builder-tools/api-builder-api/mis/run_mis_summary.api';
import { SaveCounsellingController } from '@available-tools/api-builder-tools/api-builder-api/counselling/save_counselling.api';
import { SaveCounsellingScheduleConfigController } from '@available-tools/api-builder-tools/api-builder-api/counselling/save_counselling_schedule_config.api';
import { SaveCounsellingSessionController } from '@available-tools/api-builder-tools/api-builder-api/counselling/save_counselling_session.api';
import { SaveCounsellingSessionPreferenceController } from '@available-tools/api-builder-tools/api-builder-api/counselling/save_counselling_session_preference.api';
import { SaveCounsellorAvailabilityController } from '@available-tools/api-builder-tools/api-builder-api/counselling/save_counsellor_availability.api';
import { SavePathwayConfigController } from '@available-tools/api-builder-tools/api-builder-api/counselling/save_pathway_config.api';
import { SavePathwayFactsController } from '@available-tools/api-builder-tools/api-builder-api/counselling/save_pathway_facts.api';
import { SavePlanController } from '@available-tools/api-builder-tools/api-builder-api/registration/save_plan.api';
import { SaveWorkerAccidentController } from '@available-tools/api-builder-tools/api-builder-api/worker/save_worker_accident.api';
import { SaveWorkerAvailabilityController } from '@available-tools/api-builder-tools/api-builder-api/worker/save_worker_availability.api';
import { SaveWorkerConsentController } from '@available-tools/api-builder-tools/api-builder-api/worker/save_worker_consent.api';
import { SaveWorkerCorrectionController } from '@available-tools/api-builder-tools/api-builder-api/worker/save_worker_correction.api';
import { SaveWorkerCounsellingController } from '@available-tools/api-builder-tools/api-builder-api/worker/save_worker_counselling.api';
import { SaveWorkerFamilyRequestController } from '@available-tools/api-builder-tools/api-builder-api/worker/save_worker_family_request.api';
import { SaveWorkerGrievanceController } from '@available-tools/api-builder-tools/api-builder-api/worker/save_worker_grievance.api';
import { SaveWorkerOfferController } from '@available-tools/api-builder-tools/api-builder-api/worker/save_worker_offer.api';
import { SaveWorkerPrivacyController } from '@available-tools/api-builder-tools/api-builder-api/worker/save_worker_privacy.api';
import { ScheduleCounsellingController } from '@available-tools/api-builder-tools/api-builder-api/counselling/schedule_counselling.api';
import { SetWorkerWorkStatusController } from '@available-tools/api-builder-tools/api-builder-api/staff/set_worker_work_status.api';
import { SyncFieldVisitController } from '@available-tools/api-builder-tools/api-builder-api/field/sync_field_visit.api';
import { UpdateCurrentWorkerController } from '@available-tools/api-builder-tools/api-builder-api/worker/update_current_worker.api';
import { UpdateReferralClockConfigController } from '@available-tools/api-builder-tools/api-builder-api/referral/update_referral_clock_config.api';
import { VerifyBocwEnrolmentController } from '@available-tools/api-builder-tools/api-builder-api/bocw/verify_bocw_enrolment.api';
import { WithdrawWorkerPrivacyController } from '@available-tools/api-builder-tools/api-builder-api/worker/withdraw_worker_privacy.api';
import { AskWorkerSchemeController } from '@available-tools/api-builder-tools/api-builder-api/worker/ask_worker_scheme.api';
import { ConfirmWorkerRequestController } from '@available-tools/api-builder-tools/api-builder-api/worker/confirm_worker_request.api';
import { DownloadWorkerDocumentController } from '@available-tools/api-builder-tools/api-builder-api/worker/download_worker_document.api';
import { GetReferralController } from '@available-tools/api-builder-tools/api-builder-api/referral/get_referral.api';
import { GetWorkerDocumentController } from '@available-tools/api-builder-tools/api-builder-api/worker/get_worker_document.api';
import { GetWorkerFamilyMemberController } from '@available-tools/api-builder-tools/api-builder-api/worker/get_worker_family_member.api';
import { GetWorkerJobController } from '@available-tools/api-builder-tools/api-builder-api/worker/get_worker_job.api';
import { GetWorkerMessageController } from '@available-tools/api-builder-tools/api-builder-api/worker/get_worker_message.api';
import { GetWorkerRequestController } from '@available-tools/api-builder-tools/api-builder-api/worker/get_worker_request.api';
import { GetWorkerSchemeController } from '@available-tools/api-builder-tools/api-builder-api/worker/get_worker_scheme.api';
import { MarkWorkerJobInterestController } from '@available-tools/api-builder-tools/api-builder-api/worker/mark_worker_job_interest.api';
import { MarkWorkerMessageController } from '@available-tools/api-builder-tools/api-builder-api/worker/mark_worker_message.api';
import { ApplyStaffActionService } from '@available-tools/api-builder-tools/api-builder-api/staff/apply_staff_action.api';
import { AskWorkerSchemeService } from '@available-tools/api-builder-tools/api-builder-api/worker/ask_worker_scheme.api';
import { AuthoriseTripService } from '@available-tools/api-builder-tools/api-builder-api/mela/authorise_trip.api';
import { CheckBocwService } from '@available-tools/api-builder-tools/api-builder-api/registration/check_bocw.api';
import { CloseReferralService } from '@available-tools/api-builder-tools/api-builder-api/referral/close_referral.api';
import { ConfirmBatchScheduleService } from '@available-tools/api-builder-tools/api-builder-api/schedule/confirm_batch_schedule.api';
import { ConfirmCounsellingScheduleService } from '@available-tools/api-builder-tools/api-builder-api/counselling/confirm_counselling_schedule.api';
import { ConfirmPathwayService } from '@available-tools/api-builder-tools/api-builder-api/counselling/confirm_pathway.api';
import { ConfirmWorkerRequestService } from '@available-tools/api-builder-tools/api-builder-api/worker/confirm_worker_request.api';
import { DownloadWorkerDocumentService } from '@available-tools/api-builder-tools/api-builder-api/worker/download_worker_document.api';
import { EscalateReferralService } from '@available-tools/api-builder-tools/api-builder-api/referral/escalate_referral.api';
import { ExportWorkerPrivacyService } from '@available-tools/api-builder-tools/api-builder-api/worker/export_worker_privacy.api';
import { FixDeficiencyService } from '@available-tools/api-builder-tools/api-builder-api/referral/fix_deficiency.api';
import { GetCurrentWorkerService } from '@available-tools/api-builder-tools/api-builder-api/worker/get_current_worker.api';
import { GetReferralService } from '@available-tools/api-builder-tools/api-builder-api/referral/get_referral.api';
import { GetWorkerAvailabilityService } from '@available-tools/api-builder-tools/api-builder-api/worker/get_worker_availability.api';
import { GetWorkerConsentService } from '@available-tools/api-builder-tools/api-builder-api/worker/get_worker_consent.api';
import { GetWorkerCorrectionsService } from '@available-tools/api-builder-tools/api-builder-api/worker/get_worker_corrections.api';
import { GetWorkerCounsellingService } from '@available-tools/api-builder-tools/api-builder-api/worker/get_worker_counselling.api';
import { GetWorkerDocumentService } from '@available-tools/api-builder-tools/api-builder-api/worker/get_worker_document.api';
import { GetWorkerFamilyMemberService } from '@available-tools/api-builder-tools/api-builder-api/worker/get_worker_family_member.api';
import { GetWorkerHelpService } from '@available-tools/api-builder-tools/api-builder-api/worker/get_worker_help.api';
import { GetWorkerHomeService } from '@available-tools/api-builder-tools/api-builder-api/worker/get_worker_home.api';
import { GetWorkerJobMelaService } from '@available-tools/api-builder-tools/api-builder-api/worker/get_worker_job_mela.api';
import { GetWorkerJobService } from '@available-tools/api-builder-tools/api-builder-api/worker/get_worker_job.api';
import { GetWorkerMessageService } from '@available-tools/api-builder-tools/api-builder-api/worker/get_worker_message.api';
import { GetWorkerNavService } from '@available-tools/api-builder-tools/api-builder-api/worker/get_worker_nav.api';
import { GetWorkerOffersService } from '@available-tools/api-builder-tools/api-builder-api/worker/get_worker_offers.api';
import { GetWorkerPrivacyService } from '@available-tools/api-builder-tools/api-builder-api/worker/get_worker_privacy.api';
import { GetWorkerRequestService } from '@available-tools/api-builder-tools/api-builder-api/worker/get_worker_request.api';
import { GetWorkerSchemeService } from '@available-tools/api-builder-tools/api-builder-api/worker/get_worker_scheme.api';
import { GetWorkerTrainingService } from '@available-tools/api-builder-tools/api-builder-api/worker/get_worker_training.api';
import { ListCounsellingCasesService } from '@available-tools/api-builder-tools/api-builder-api/counselling/list_counselling_cases.api';
import { ListWorkerDocumentsService } from '@available-tools/api-builder-tools/api-builder-api/worker/list_worker_documents.api';
import { ListWorkerFamilyRequestsService } from '@available-tools/api-builder-tools/api-builder-api/worker/list_worker_family_requests.api';
import { ListWorkerFamilyService } from '@available-tools/api-builder-tools/api-builder-api/worker/list_worker_family.api';
import { ListWorkerGrievancesService } from '@available-tools/api-builder-tools/api-builder-api/worker/list_worker_grievances.api';
import { ListWorkerHouseholdService } from '@available-tools/api-builder-tools/api-builder-api/worker/list_worker_household.api';
import { ListWorkerJobsService } from '@available-tools/api-builder-tools/api-builder-api/worker/list_worker_jobs.api';
import { ListWorkerMessagesService } from '@available-tools/api-builder-tools/api-builder-api/worker/list_worker_messages.api';
import { ListWorkerRequestsService } from '@available-tools/api-builder-tools/api-builder-api/worker/list_worker_requests.api';
import { ListWorkerSchemesService } from '@available-tools/api-builder-tools/api-builder-api/worker/list_worker_schemes.api';
import { ListWorkerUpdatesService } from '@available-tools/api-builder-tools/api-builder-api/worker/list_worker_updates.api';
import { MarkWorkerJobInterestService } from '@available-tools/api-builder-tools/api-builder-api/worker/mark_worker_job_interest.api';
import { MarkWorkerMessageService } from '@available-tools/api-builder-tools/api-builder-api/worker/mark_worker_message.api';
import { MarkWorkerUpdatesService } from '@available-tools/api-builder-tools/api-builder-api/worker/mark_worker_updates.api';
import { MatchSchemesService } from '@available-tools/api-builder-tools/api-builder-api/registration/match_schemes.api';
import { ProposeBatchScheduleService } from '@available-tools/api-builder-tools/api-builder-api/schedule/propose_batch_schedule.api';
import { ProposeCounsellingScheduleService } from '@available-tools/api-builder-tools/api-builder-api/counselling/propose_counselling_schedule.api';
import { RaiseReferralService } from '@available-tools/api-builder-tools/api-builder-api/referral/raise_referral.api';
import { RaiseVocationalReferralService } from '@available-tools/api-builder-tools/api-builder-api/counselling/raise_vocational_referral.api';
import { ReadCounsellingPreferenceService } from '@available-tools/api-builder-tools/api-builder-api/counselling/read_counselling_preference.api';
import { ReadCounsellingScheduleConfigService } from '@available-tools/api-builder-tools/api-builder-api/counselling/read_counselling_schedule_config.api';
import { ReadCounsellingScheduleSlotsService } from '@available-tools/api-builder-tools/api-builder-api/counselling/read_counselling_schedule_slots.api';
import { ReadCounsellorAvailabilityService } from '@available-tools/api-builder-tools/api-builder-api/counselling/read_counsellor_availability.api';
import { ReadCounsellorHomeService } from '@available-tools/api-builder-tools/api-builder-api/counselling/read_counsellor_home.api';
import { ReadMisRecordsService } from '@available-tools/api-builder-tools/api-builder-api/mis/read_mis_records.api';
import { ReadPathwayConfigService } from '@available-tools/api-builder-tools/api-builder-api/counselling/read_pathway_config.api';
import { ReadPathwayContextService } from '@available-tools/api-builder-tools/api-builder-api/counselling/read_pathway_context.api';
import { ReadReferralClockConfigService } from '@available-tools/api-builder-tools/api-builder-api/referral/read_referral_clock_config.api';
import { ReadStaffHomeService } from '@available-tools/api-builder-tools/api-builder-api/staff/read_staff_home.api';
import { RecommendGoalsService } from '@available-tools/api-builder-tools/api-builder-api/registration/recommend_goals.api';
import { RecommendPathwayService } from '@available-tools/api-builder-tools/api-builder-api/counselling/recommend_pathway.api';
import { ReconcileTripLegService } from '@available-tools/api-builder-tools/api-builder-api/mela/reconcile_trip_leg.api';
import { RecordCounsellingFollowUpService } from '@available-tools/api-builder-tools/api-builder-api/counselling/record_counselling_follow_up.api';
import { RecordManualFallbackService } from '@available-tools/api-builder-tools/api-builder-api/referral/record_manual_fallback.api';
import { RecordMisAuditService } from '@available-tools/api-builder-tools/api-builder-api/mis/record_mis_audit.api';
import { RecordSpotOfferService } from '@available-tools/api-builder-tools/api-builder-api/mela/record_spot_offer.api';
import { RecordTrainingService } from '@available-tools/api-builder-tools/api-builder-api/mela/record_training.api';
import { ReferBocwEnrolmentService } from '@available-tools/api-builder-tools/api-builder-api/bocw/refer_bocw_enrolment.api';
import { ReferCounsellingService } from '@available-tools/api-builder-tools/api-builder-api/counselling/refer_counselling.api';
import { RegisterBocwEnrolmentService } from '@available-tools/api-builder-tools/api-builder-api/bocw/register_bocw_enrolment.api';
import { RegisterHouseholdService } from '@available-tools/api-builder-tools/api-builder-api/registration/register_household.api';
import { RegisterMelaService } from '@available-tools/api-builder-tools/api-builder-api/mela/register_mela.api';
import { RegisterWorkerJobMelaService } from '@available-tools/api-builder-tools/api-builder-api/worker/register_worker_job_mela.api';
import { RejectCounsellingScheduleService } from '@available-tools/api-builder-tools/api-builder-api/counselling/reject_counselling_schedule.api';
import { ResolveDuplicateService } from '@available-tools/api-builder-tools/api-builder-api/registration/resolve_duplicate.api';
import { ResolveSyncConflictService } from '@available-tools/api-builder-tools/api-builder-api/field/resolve_sync_conflict.api';
import { ReturnBocwEnrolmentService } from '@available-tools/api-builder-tools/api-builder-api/bocw/return_bocw_enrolment.api';
import { RunGovernedQueryService } from '@available-tools/api-builder-tools/api-builder-api/mis/run_governed_query.api';
import { RunMisSummaryService } from '@available-tools/api-builder-tools/api-builder-api/mis/run_mis_summary.api';
import { SaveCounsellingScheduleConfigService } from '@available-tools/api-builder-tools/api-builder-api/counselling/save_counselling_schedule_config.api';
import { SaveCounsellingService } from '@available-tools/api-builder-tools/api-builder-api/counselling/save_counselling.api';
import { SaveCounsellingSessionPreferenceService } from '@available-tools/api-builder-tools/api-builder-api/counselling/save_counselling_session_preference.api';
import { SaveCounsellingSessionService } from '@available-tools/api-builder-tools/api-builder-api/counselling/save_counselling_session.api';
import { SaveCounsellorAvailabilityService } from '@available-tools/api-builder-tools/api-builder-api/counselling/save_counsellor_availability.api';
import { SavePathwayConfigService } from '@available-tools/api-builder-tools/api-builder-api/counselling/save_pathway_config.api';
import { SavePathwayFactsService } from '@available-tools/api-builder-tools/api-builder-api/counselling/save_pathway_facts.api';
import { SavePlanService } from '@available-tools/api-builder-tools/api-builder-api/registration/save_plan.api';
import { SaveWorkerAccidentService } from '@available-tools/api-builder-tools/api-builder-api/worker/save_worker_accident.api';
import { SaveWorkerAvailabilityService } from '@available-tools/api-builder-tools/api-builder-api/worker/save_worker_availability.api';
import { SaveWorkerConsentService } from '@available-tools/api-builder-tools/api-builder-api/worker/save_worker_consent.api';
import { SaveWorkerCorrectionService } from '@available-tools/api-builder-tools/api-builder-api/worker/save_worker_correction.api';
import { SaveWorkerCounsellingService } from '@available-tools/api-builder-tools/api-builder-api/worker/save_worker_counselling.api';
import { SaveWorkerFamilyRequestService } from '@available-tools/api-builder-tools/api-builder-api/worker/save_worker_family_request.api';
import { SaveWorkerGrievanceService } from '@available-tools/api-builder-tools/api-builder-api/worker/save_worker_grievance.api';
import { SaveWorkerOfferService } from '@available-tools/api-builder-tools/api-builder-api/worker/save_worker_offer.api';
import { SaveWorkerPrivacyService } from '@available-tools/api-builder-tools/api-builder-api/worker/save_worker_privacy.api';
import { ScheduleCounsellingService } from '@available-tools/api-builder-tools/api-builder-api/counselling/schedule_counselling.api';
import { SetWorkerWorkStatusService } from '@available-tools/api-builder-tools/api-builder-api/staff/set_worker_work_status.api';
import { SyncFieldVisitService } from '@available-tools/api-builder-tools/api-builder-api/field/sync_field_visit.api';
import { UpdateCurrentWorkerService } from '@available-tools/api-builder-tools/api-builder-api/worker/update_current_worker.api';
import { UpdateReferralClockConfigService } from '@available-tools/api-builder-tools/api-builder-api/referral/update_referral_clock_config.api';
import { VerifyBocwEnrolmentService } from '@available-tools/api-builder-tools/api-builder-api/bocw/verify_bocw_enrolment.api';
import { WithdrawWorkerPrivacyService } from '@available-tools/api-builder-tools/api-builder-api/worker/withdraw_worker_privacy.api';

export const apiBuilderApiControllers = [
    ApplyStaffActionController,
    AuthoriseTripController,
    CheckBocwController,
    CloseReferralController,
    ConfirmBatchScheduleController,
    ConfirmCounsellingScheduleController,
    ConfirmPathwayController,
    EscalateReferralController,
    ExportWorkerPrivacyController,
    FixDeficiencyController,
    GetCurrentWorkerController,
    GetWorkerAvailabilityController,
    GetWorkerConsentController,
    GetWorkerCorrectionsController,
    GetWorkerCounsellingController,
    GetWorkerHelpController,
    GetWorkerHomeController,
    GetWorkerJobMelaController,
    GetWorkerNavController,
    GetWorkerOffersController,
    GetWorkerPrivacyController,
    GetWorkerTrainingController,
    ListCounsellingCasesController,
    ListWorkerDocumentsController,
    ListWorkerFamilyController,
    ListWorkerFamilyRequestsController,
    ListWorkerGrievancesController,
    ListWorkerHouseholdController,
    ListWorkerJobsController,
    ListWorkerMessagesController,
    ListWorkerRequestsController,
    ListWorkerSchemesController,
    ListWorkerUpdatesController,
    MarkWorkerUpdatesController,
    MatchSchemesController,
    ProposeBatchScheduleController,
    ProposeCounsellingScheduleController,
    RaiseReferralController,
    RaiseVocationalReferralController,
    ReadCounsellingPreferenceController,
    ReadCounsellingScheduleConfigController,
    ReadCounsellingScheduleSlotsController,
    ReadCounsellorAvailabilityController,
    ReadCounsellorHomeController,
    ReadMisRecordsController,
    ReadPathwayConfigController,
    ReadPathwayContextController,
    ReadReferralClockConfigController,
    ReadStaffHomeController,
    RecommendGoalsController,
    RecommendPathwayController,
    ReconcileTripLegController,
    RecordCounsellingFollowUpController,
    RecordManualFallbackController,
    RecordMisAuditController,
    RecordSpotOfferController,
    RecordTrainingController,
    ReferBocwEnrolmentController,
    ReferCounsellingController,
    RegisterBocwEnrolmentController,
    RegisterHouseholdController,
    RegisterMelaController,
    RegisterWorkerJobMelaController,
    RejectCounsellingScheduleController,
    ResolveDuplicateController,
    ResolveSyncConflictController,
    ReturnBocwEnrolmentController,
    RunGovernedQueryController,
    RunMisSummaryController,
    SaveCounsellingController,
    SaveCounsellingScheduleConfigController,
    SaveCounsellingSessionController,
    SaveCounsellingSessionPreferenceController,
    SaveCounsellorAvailabilityController,
    SavePathwayConfigController,
    SavePathwayFactsController,
    SavePlanController,
    SaveWorkerAccidentController,
    SaveWorkerAvailabilityController,
    SaveWorkerConsentController,
    SaveWorkerCorrectionController,
    SaveWorkerCounsellingController,
    SaveWorkerFamilyRequestController,
    SaveWorkerGrievanceController,
    SaveWorkerOfferController,
    SaveWorkerPrivacyController,
    ScheduleCounsellingController,
    SetWorkerWorkStatusController,
    SyncFieldVisitController,
    UpdateCurrentWorkerController,
    UpdateReferralClockConfigController,
    VerifyBocwEnrolmentController,
    WithdrawWorkerPrivacyController,
    AskWorkerSchemeController,
    ConfirmWorkerRequestController,
    DownloadWorkerDocumentController,
    GetReferralController,
    GetWorkerDocumentController,
    GetWorkerFamilyMemberController,
    GetWorkerJobController,
    GetWorkerMessageController,
    GetWorkerRequestController,
    GetWorkerSchemeController,
    MarkWorkerJobInterestController,
    MarkWorkerMessageController,
];

export const apiBuilderApiServices = [
    ApplyStaffActionService,
    AskWorkerSchemeService,
    AuthoriseTripService,
    CheckBocwService,
    CloseReferralService,
    ConfirmBatchScheduleService,
    ConfirmCounsellingScheduleService,
    ConfirmPathwayService,
    ConfirmWorkerRequestService,
    DownloadWorkerDocumentService,
    EscalateReferralService,
    ExportWorkerPrivacyService,
    FixDeficiencyService,
    GetCurrentWorkerService,
    GetReferralService,
    GetWorkerAvailabilityService,
    GetWorkerConsentService,
    GetWorkerCorrectionsService,
    GetWorkerCounsellingService,
    GetWorkerDocumentService,
    GetWorkerFamilyMemberService,
    GetWorkerHelpService,
    GetWorkerHomeService,
    GetWorkerJobMelaService,
    GetWorkerJobService,
    GetWorkerMessageService,
    GetWorkerNavService,
    GetWorkerOffersService,
    GetWorkerPrivacyService,
    GetWorkerRequestService,
    GetWorkerSchemeService,
    GetWorkerTrainingService,
    ListCounsellingCasesService,
    ListWorkerDocumentsService,
    ListWorkerFamilyRequestsService,
    ListWorkerFamilyService,
    ListWorkerGrievancesService,
    ListWorkerHouseholdService,
    ListWorkerJobsService,
    ListWorkerMessagesService,
    ListWorkerRequestsService,
    ListWorkerSchemesService,
    ListWorkerUpdatesService,
    MarkWorkerJobInterestService,
    MarkWorkerMessageService,
    MarkWorkerUpdatesService,
    MatchSchemesService,
    ProposeBatchScheduleService,
    ProposeCounsellingScheduleService,
    RaiseReferralService,
    RaiseVocationalReferralService,
    ReadCounsellingPreferenceService,
    ReadCounsellingScheduleConfigService,
    ReadCounsellingScheduleSlotsService,
    ReadCounsellorAvailabilityService,
    ReadCounsellorHomeService,
    ReadMisRecordsService,
    ReadPathwayConfigService,
    ReadPathwayContextService,
    ReadReferralClockConfigService,
    ReadStaffHomeService,
    RecommendGoalsService,
    RecommendPathwayService,
    ReconcileTripLegService,
    RecordCounsellingFollowUpService,
    RecordManualFallbackService,
    RecordMisAuditService,
    RecordSpotOfferService,
    RecordTrainingService,
    ReferBocwEnrolmentService,
    ReferCounsellingService,
    RegisterBocwEnrolmentService,
    RegisterHouseholdService,
    RegisterMelaService,
    RegisterWorkerJobMelaService,
    RejectCounsellingScheduleService,
    ResolveDuplicateService,
    ResolveSyncConflictService,
    ReturnBocwEnrolmentService,
    RunGovernedQueryService,
    RunMisSummaryService,
    SaveCounsellingScheduleConfigService,
    SaveCounsellingService,
    SaveCounsellingSessionPreferenceService,
    SaveCounsellingSessionService,
    SaveCounsellorAvailabilityService,
    SavePathwayConfigService,
    SavePathwayFactsService,
    SavePlanService,
    SaveWorkerAccidentService,
    SaveWorkerAvailabilityService,
    SaveWorkerConsentService,
    SaveWorkerCorrectionService,
    SaveWorkerCounsellingService,
    SaveWorkerFamilyRequestService,
    SaveWorkerGrievanceService,
    SaveWorkerOfferService,
    SaveWorkerPrivacyService,
    ScheduleCounsellingService,
    SetWorkerWorkStatusService,
    SyncFieldVisitService,
    UpdateCurrentWorkerService,
    UpdateReferralClockConfigService,
    VerifyBocwEnrolmentService,
    WithdrawWorkerPrivacyService,
];
