import { Module } from '@nestjs/common';
import {
    CreateJobRoleController,
    CreateJobRoleService,
} from '@generated-crud/job_role/create_job_role.api';
import {
    CreateSchemeController,
    CreateSchemeService,
} from '@generated-crud/scheme/create_scheme.api';
import {
    DeleteJobRoleController,
    DeleteJobRoleService,
} from '@generated-crud/job_role/delete_job_role.api';
import {
    DeleteSchemeController,
    DeleteSchemeService,
} from '@generated-crud/scheme/delete_scheme.api';
import {
    ListAccidentReportController,
    ListAccidentReportService,
} from '@generated-crud/accident_report/list_accident_report.api';
import {
    ListAssessmentBatchController,
    ListAssessmentBatchService,
} from '@generated-crud/assessment_batch/list_assessment_batch.api';
import {
    ListAuditLogController,
    ListAuditLogService,
} from '@generated-crud/audit_log/list_audit_log.api';
import {
    ListBocwEnrolmentController,
    ListBocwEnrolmentService,
} from '@generated-crud/bocw_enrolment/list_bocw_enrolment.api';
import {
    ListBocwRegisterController,
    ListBocwRegisterService,
} from '@generated-crud/bocw_register/list_bocw_register.api';
import {
    ListConsentRecordController,
    ListConsentRecordService,
} from '@generated-crud/consent_record/list_consent_record.api';
import {
    ListCounsellingChangeController,
    ListCounsellingChangeService,
} from '@generated-crud/counselling_change/list_counselling_change.api';
import {
    ListCounsellingController,
    ListCounsellingService,
} from '@generated-crud/counselling/list_counselling.api';
import {
    ListCounsellingScheduleConfigController,
    ListCounsellingScheduleConfigService,
} from '@generated-crud/counselling_schedule_config/list_counselling_schedule_config.api';
import {
    ListCounsellingScheduleRunController,
    ListCounsellingScheduleRunService,
} from '@generated-crud/counselling_schedule_run/list_counselling_schedule_run.api';
import {
    ListCounsellorAvailabilityController,
    ListCounsellorAvailabilityService,
} from '@generated-crud/counsellor_availability/list_counsellor_availability.api';
import {
    ListDependentController,
    ListDependentService,
} from '@generated-crud/dependent/list_dependent.api';
import {
    ListEmployerDemandController,
    ListEmployerDemandService,
} from '@generated-crud/employer_demand/list_employer_demand.api';
import {
    ListFamilyMemberRequestController,
    ListFamilyMemberRequestService,
} from '@generated-crud/family_member_request/list_family_member_request.api';
import {
    ListFamilyVisitRequestController,
    ListFamilyVisitRequestService,
} from '@generated-crud/family_visit_request/list_family_visit_request.api';
import {
    ListFieldVisitController,
    ListFieldVisitService,
} from '@generated-crud/field_visit/list_field_visit.api';
import {
    ListGrievanceController,
    ListGrievanceService,
} from '@generated-crud/grievance/list_grievance.api';
import {
    ListJobInterestController,
    ListJobInterestService,
} from '@generated-crud/job_interest/list_job_interest.api';
import {
    ListJobMelaController,
    ListJobMelaService,
} from '@generated-crud/job_mela/list_job_mela.api';
import {
    ListJobRoleController,
    ListJobRoleService,
} from '@generated-crud/job_role/list_job_role.api';
import {
    ListJourneyController,
    ListJourneyService,
} from '@generated-crud/journey/list_journey.api';
import {
    ListJourneyStepController,
    ListJourneyStepService,
} from '@generated-crud/journey_step/list_journey_step.api';
import {
    ListPathwayGoalRuleController,
    ListPathwayGoalRuleService,
} from '@generated-crud/pathway_goal_rule/list_pathway_goal_rule.api';
import {
    ListPathwayStartRuleController,
    ListPathwayStartRuleService,
} from '@generated-crud/pathway_start_rule/list_pathway_start_rule.api';
import {
    ListPlacementController,
    ListPlacementService,
} from '@generated-crud/placement/list_placement.api';
import {
    ListPrivacyChoiceController,
    ListPrivacyChoiceService,
} from '@generated-crud/privacy_choice/list_privacy_choice.api';
import {
    ListProfileCorrectionController,
    ListProfileCorrectionService,
} from '@generated-crud/profile_correction/list_profile_correction.api';
import {
    ListQualificationController,
    ListQualificationService,
} from '@generated-crud/qualification/list_qualification.api';
import {
    ListReferralAskController,
    ListReferralAskService,
} from '@generated-crud/referral_ask/list_referral_ask.api';
import {
    ListReferralClockConfigController,
    ListReferralClockConfigService,
} from '@generated-crud/referral_clock_config/list_referral_clock_config.api';
import {
    ListReferralController,
    ListReferralService,
} from '@generated-crud/referral/list_referral.api';
import {
    ListReportController,
    ListReportService,
} from '@generated-crud/report/list_report.api';
import {
    ListSchemeController,
    ListSchemeService,
} from '@generated-crud/scheme/list_scheme.api';
import {
    ListSkillLinkController,
    ListSkillLinkService,
} from '@generated-crud/skill_link/list_skill_link.api';
import {
    ListStaffAssignmentController,
    ListStaffAssignmentService,
} from '@generated-crud/staff_assignment/list_staff_assignment.api';
import {
    ListWorkerAvailabilityController,
    ListWorkerAvailabilityService,
} from '@generated-crud/worker_availability/list_worker_availability.api';
import {
    ListWorkerController,
    ListWorkerService,
} from '@generated-crud/worker/list_worker.api';
import {
    ListWorkerDocumentController,
    ListWorkerDocumentService,
} from '@generated-crud/worker_document/list_worker_document.api';
import {
    ListWorkerMessageController,
    ListWorkerMessageService,
} from '@generated-crud/worker_message/list_worker_message.api';
import {
    ListWorkerUpdateController,
    ListWorkerUpdateService,
} from '@generated-crud/worker_update/list_worker_update.api';
import {
    ListWorksiteController,
    ListWorksiteService,
} from '@generated-crud/worksite/list_worksite.api';
import {
    UpdateJobRoleController,
    UpdateJobRoleService,
} from '@generated-crud/job_role/update_job_role.api';
import {
    UpdateSchemeController,
    UpdateSchemeService,
} from '@generated-crud/scheme/update_scheme.api';
import {
    ViewAccidentReportController,
    ViewAccidentReportService,
} from '@generated-crud/accident_report/view_accident_report.api';
import {
    ViewAssessmentBatchController,
    ViewAssessmentBatchService,
} from '@generated-crud/assessment_batch/view_assessment_batch.api';
import {
    ViewAuditLogController,
    ViewAuditLogService,
} from '@generated-crud/audit_log/view_audit_log.api';
import {
    ViewBocwEnrolmentController,
    ViewBocwEnrolmentService,
} from '@generated-crud/bocw_enrolment/view_bocw_enrolment.api';
import {
    ViewBocwRegisterController,
    ViewBocwRegisterService,
} from '@generated-crud/bocw_register/view_bocw_register.api';
import {
    ViewConsentRecordController,
    ViewConsentRecordService,
} from '@generated-crud/consent_record/view_consent_record.api';
import {
    ViewCounsellingChangeController,
    ViewCounsellingChangeService,
} from '@generated-crud/counselling_change/view_counselling_change.api';
import {
    ViewCounsellingController,
    ViewCounsellingService,
} from '@generated-crud/counselling/view_counselling.api';
import {
    ViewCounsellingScheduleConfigController,
    ViewCounsellingScheduleConfigService,
} from '@generated-crud/counselling_schedule_config/view_counselling_schedule_config.api';
import {
    ViewCounsellingScheduleRunController,
    ViewCounsellingScheduleRunService,
} from '@generated-crud/counselling_schedule_run/view_counselling_schedule_run.api';
import {
    ViewCounsellorAvailabilityController,
    ViewCounsellorAvailabilityService,
} from '@generated-crud/counsellor_availability/view_counsellor_availability.api';
import {
    ViewDependentController,
    ViewDependentService,
} from '@generated-crud/dependent/view_dependent.api';
import {
    ViewEmployerDemandController,
    ViewEmployerDemandService,
} from '@generated-crud/employer_demand/view_employer_demand.api';
import {
    ViewFamilyMemberRequestController,
    ViewFamilyMemberRequestService,
} from '@generated-crud/family_member_request/view_family_member_request.api';
import {
    ViewFamilyVisitRequestController,
    ViewFamilyVisitRequestService,
} from '@generated-crud/family_visit_request/view_family_visit_request.api';
import {
    ViewFieldVisitController,
    ViewFieldVisitService,
} from '@generated-crud/field_visit/view_field_visit.api';
import {
    ViewGrievanceController,
    ViewGrievanceService,
} from '@generated-crud/grievance/view_grievance.api';
import {
    ViewJobInterestController,
    ViewJobInterestService,
} from '@generated-crud/job_interest/view_job_interest.api';
import {
    ViewJobMelaController,
    ViewJobMelaService,
} from '@generated-crud/job_mela/view_job_mela.api';
import {
    ViewJobRoleController,
    ViewJobRoleService,
} from '@generated-crud/job_role/view_job_role.api';
import {
    ViewJourneyController,
    ViewJourneyService,
} from '@generated-crud/journey/view_journey.api';
import {
    ViewJourneyStepController,
    ViewJourneyStepService,
} from '@generated-crud/journey_step/view_journey_step.api';
import {
    ViewPathwayGoalRuleController,
    ViewPathwayGoalRuleService,
} from '@generated-crud/pathway_goal_rule/view_pathway_goal_rule.api';
import {
    ViewPathwayStartRuleController,
    ViewPathwayStartRuleService,
} from '@generated-crud/pathway_start_rule/view_pathway_start_rule.api';
import {
    ViewPlacementController,
    ViewPlacementService,
} from '@generated-crud/placement/view_placement.api';
import {
    ViewPrivacyChoiceController,
    ViewPrivacyChoiceService,
} from '@generated-crud/privacy_choice/view_privacy_choice.api';
import {
    ViewProfileCorrectionController,
    ViewProfileCorrectionService,
} from '@generated-crud/profile_correction/view_profile_correction.api';
import {
    ViewQualificationController,
    ViewQualificationService,
} from '@generated-crud/qualification/view_qualification.api';
import {
    ViewReferralAskController,
    ViewReferralAskService,
} from '@generated-crud/referral_ask/view_referral_ask.api';
import {
    ViewReferralClockConfigController,
    ViewReferralClockConfigService,
} from '@generated-crud/referral_clock_config/view_referral_clock_config.api';
import {
    ViewReferralController,
    ViewReferralService,
} from '@generated-crud/referral/view_referral.api';
import {
    ViewReportController,
    ViewReportService,
} from '@generated-crud/report/view_report.api';
import {
    ViewSchemeController,
    ViewSchemeService,
} from '@generated-crud/scheme/view_scheme.api';
import {
    ViewSkillLinkController,
    ViewSkillLinkService,
} from '@generated-crud/skill_link/view_skill_link.api';
import {
    ViewStaffAssignmentController,
    ViewStaffAssignmentService,
} from '@generated-crud/staff_assignment/view_staff_assignment.api';
import {
    ViewWorkerAvailabilityController,
    ViewWorkerAvailabilityService,
} from '@generated-crud/worker_availability/view_worker_availability.api';
import {
    ViewWorkerController,
    ViewWorkerService,
} from '@generated-crud/worker/view_worker.api';
import {
    ViewWorkerDocumentController,
    ViewWorkerDocumentService,
} from '@generated-crud/worker_document/view_worker_document.api';
import {
    ViewWorkerMessageController,
    ViewWorkerMessageService,
} from '@generated-crud/worker_message/view_worker_message.api';
import {
    ViewWorkerUpdateController,
    ViewWorkerUpdateService,
} from '@generated-crud/worker_update/view_worker_update.api';
import {
    ViewWorksiteController,
    ViewWorksiteService,
} from '@generated-crud/worksite/view_worksite.api';

@Module({
    controllers: [
        CreateJobRoleController,
        CreateSchemeController,
        DeleteJobRoleController,
        DeleteSchemeController,
        ListAccidentReportController,
        ListAssessmentBatchController,
        ListAuditLogController,
        ListBocwEnrolmentController,
        ListBocwRegisterController,
        ListConsentRecordController,
        ListCounsellingChangeController,
        ListCounsellingController,
        ListCounsellingScheduleConfigController,
        ListCounsellingScheduleRunController,
        ListCounsellorAvailabilityController,
        ListDependentController,
        ListEmployerDemandController,
        ListFamilyMemberRequestController,
        ListFamilyVisitRequestController,
        ListFieldVisitController,
        ListGrievanceController,
        ListJobInterestController,
        ListJobMelaController,
        ListJobRoleController,
        ListJourneyController,
        ListJourneyStepController,
        ListPathwayGoalRuleController,
        ListPathwayStartRuleController,
        ListPlacementController,
        ListPrivacyChoiceController,
        ListProfileCorrectionController,
        ListQualificationController,
        ListReferralAskController,
        ListReferralClockConfigController,
        ListReferralController,
        ListReportController,
        ListSchemeController,
        ListSkillLinkController,
        ListStaffAssignmentController,
        ListWorkerAvailabilityController,
        ListWorkerController,
        ListWorkerDocumentController,
        ListWorkerMessageController,
        ListWorkerUpdateController,
        ListWorksiteController,
        UpdateJobRoleController,
        UpdateSchemeController,
        ViewAccidentReportController,
        ViewAssessmentBatchController,
        ViewAuditLogController,
        ViewBocwEnrolmentController,
        ViewBocwRegisterController,
        ViewConsentRecordController,
        ViewCounsellingChangeController,
        ViewCounsellingController,
        ViewCounsellingScheduleConfigController,
        ViewCounsellingScheduleRunController,
        ViewCounsellorAvailabilityController,
        ViewDependentController,
        ViewEmployerDemandController,
        ViewFamilyMemberRequestController,
        ViewFamilyVisitRequestController,
        ViewFieldVisitController,
        ViewGrievanceController,
        ViewJobInterestController,
        ViewJobMelaController,
        ViewJobRoleController,
        ViewJourneyController,
        ViewJourneyStepController,
        ViewPathwayGoalRuleController,
        ViewPathwayStartRuleController,
        ViewPlacementController,
        ViewPrivacyChoiceController,
        ViewProfileCorrectionController,
        ViewQualificationController,
        ViewReferralAskController,
        ViewReferralClockConfigController,
        ViewReferralController,
        ViewReportController,
        ViewSchemeController,
        ViewSkillLinkController,
        ViewStaffAssignmentController,
        ViewWorkerAvailabilityController,
        ViewWorkerController,
        ViewWorkerDocumentController,
        ViewWorkerMessageController,
        ViewWorkerUpdateController,
        ViewWorksiteController,
    ],
    providers: [
        CreateJobRoleService,
        CreateSchemeService,
        DeleteJobRoleService,
        DeleteSchemeService,
        ListAccidentReportService,
        ListAssessmentBatchService,
        ListAuditLogService,
        ListBocwEnrolmentService,
        ListBocwRegisterService,
        ListConsentRecordService,
        ListCounsellingChangeService,
        ListCounsellingService,
        ListCounsellingScheduleConfigService,
        ListCounsellingScheduleRunService,
        ListCounsellorAvailabilityService,
        ListDependentService,
        ListEmployerDemandService,
        ListFamilyMemberRequestService,
        ListFamilyVisitRequestService,
        ListFieldVisitService,
        ListGrievanceService,
        ListJobInterestService,
        ListJobMelaService,
        ListJobRoleService,
        ListJourneyService,
        ListJourneyStepService,
        ListPathwayGoalRuleService,
        ListPathwayStartRuleService,
        ListPlacementService,
        ListPrivacyChoiceService,
        ListProfileCorrectionService,
        ListQualificationService,
        ListReferralAskService,
        ListReferralClockConfigService,
        ListReferralService,
        ListReportService,
        ListSchemeService,
        ListSkillLinkService,
        ListStaffAssignmentService,
        ListWorkerAvailabilityService,
        ListWorkerService,
        ListWorkerDocumentService,
        ListWorkerMessageService,
        ListWorkerUpdateService,
        ListWorksiteService,
        UpdateJobRoleService,
        UpdateSchemeService,
        ViewAccidentReportService,
        ViewAssessmentBatchService,
        ViewAuditLogService,
        ViewBocwEnrolmentService,
        ViewBocwRegisterService,
        ViewConsentRecordService,
        ViewCounsellingChangeService,
        ViewCounsellingService,
        ViewCounsellingScheduleConfigService,
        ViewCounsellingScheduleRunService,
        ViewCounsellorAvailabilityService,
        ViewDependentService,
        ViewEmployerDemandService,
        ViewFamilyMemberRequestService,
        ViewFamilyVisitRequestService,
        ViewFieldVisitService,
        ViewGrievanceService,
        ViewJobInterestService,
        ViewJobMelaService,
        ViewJobRoleService,
        ViewJourneyService,
        ViewJourneyStepService,
        ViewPathwayGoalRuleService,
        ViewPathwayStartRuleService,
        ViewPlacementService,
        ViewPrivacyChoiceService,
        ViewProfileCorrectionService,
        ViewQualificationService,
        ViewReferralAskService,
        ViewReferralClockConfigService,
        ViewReferralService,
        ViewReportService,
        ViewSchemeService,
        ViewSkillLinkService,
        ViewStaffAssignmentService,
        ViewWorkerAvailabilityService,
        ViewWorkerService,
        ViewWorkerDocumentService,
        ViewWorkerMessageService,
        ViewWorkerUpdateService,
        ViewWorksiteService,
    ],
})
export class GeneratedCrudApiModule {}
