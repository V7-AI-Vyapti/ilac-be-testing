import type {
    FunctionDefinition,
    RegisteredFunction,
} from '@vyapti/core/function-library';
import {
    authorise_trip,
    authoriseTripDefinition,
} from './functions/authorise_trip.js';
import { check_bocw, checkBocwDefinition } from './functions/check_bocw.js';
import {
    close_referral,
    closeReferralDefinition,
} from './functions/close_referral.js';
import {
    confirm_batch_schedule,
    confirmBatchScheduleDefinition,
} from './functions/confirm_batch_schedule.js';
import {
    confirm_pathway,
    confirmPathwayDefinition,
} from './functions/confirm_pathway.js';
import {
    escalate_referral,
    escalateReferralDefinition,
} from './functions/escalate_referral.js';
import {
    fix_deficiency,
    fixDeficiencyDefinition,
} from './functions/fix_deficiency.js';
import {
    match_schemes,
    matchSchemesDefinition,
} from './functions/match_schemes.js';
import {
    propose_batch_schedule,
    proposeBatchScheduleDefinition,
} from './functions/propose_batch_schedule.js';
import {
    raise_referral,
    raiseReferralDefinition,
} from './functions/raise_referral.js';
import {
    raise_vocational_referral,
    raiseVocationalReferralDefinition,
} from './functions/raise_vocational_referral.js';
import {
    read_counsellor_home,
    readCounsellorHomeDefinition,
} from './functions/read_counsellor_home.js';
import {
    list_counselling_cases,
    list_counselling_cases_records,
    listCounsellingCasesDefinition,
} from './functions/list_counselling_cases.js';
import { read_counselling_case } from './functions/read_counselling_case.js';
import {
    list_worker_household,
    listWorkerHouseholdDefinition,
} from './functions/list_worker_household.js';
import {
    get_referral,
    getReferralDefinition,
} from './functions/get_referral.js';
import {
    read_referral_clock_config,
    readReferralClockConfigDefinition,
} from './functions/read_referral_clock_config.js';
import {
    update_referral_clock_config,
    updateReferralClockConfigDefinition,
} from './functions/update_referral_clock_config.js';
import {
    read_counselling_preference,
    readCounsellingPreferenceDefinition,
} from './functions/read_counselling_preference.js';
import {
    read_mis_records,
    readMisRecordsDefinition,
} from './functions/read_mis_records.js';
import {
    read_staff_home,
    readStaffHomeDefinition,
} from './functions/read_staff_home.js';
import {
    record_counselling_follow_up,
    recordCounsellingFollowUpDefinition,
} from './functions/record_counselling_follow_up.js';
import {
    record_mis_audit,
    recordMisAuditDefinition,
} from './functions/record_mis_audit.js';
import {
    refer_bocw_enrolment,
    referBocwEnrolmentDefinition,
} from './functions/refer_bocw_enrolment.js';
import {
    refer_counselling,
    referCounsellingDefinition,
} from './functions/refer_counselling.js';
import {
    confirm_counselling_schedule,
    confirmCounsellingScheduleDefinition,
} from './functions/confirm_counselling_schedule.js';
import {
    propose_counselling_schedule,
    proposeCounsellingScheduleDefinition,
} from './functions/propose_counselling_schedule.js';
import {
    read_counsellor_availability,
    readCounsellorAvailabilityDefinition,
} from './functions/read_counsellor_availability.js';
import {
    read_counselling_schedule_config,
    readCounsellingScheduleConfigDefinition,
} from './functions/read_counselling_schedule_config.js';
import {
    read_counselling_schedule_slots,
    readCounsellingScheduleSlotsDefinition,
} from './functions/read_counselling_schedule_slots.js';
import {
    read_pathway_config,
    readPathwayConfigDefinition,
} from './functions/read_pathway_config.js';
import {
    read_pathway_context,
    readPathwayContextDefinition,
} from './functions/read_pathway_context.js';
import {
    reject_counselling_schedule,
    rejectCounsellingScheduleDefinition,
} from './functions/reject_counselling_schedule.js';
import {
    save_counsellor_availability,
    saveCounsellorAvailabilityDefinition,
} from './functions/save_counsellor_availability.js';
import {
    save_counselling_schedule_config,
    saveCounsellingScheduleConfigDefinition,
} from './functions/save_counselling_schedule_config.js';
import {
    save_counselling_session_preference,
    saveCounsellingSessionPreferenceDefinition,
} from './functions/save_counselling_session_preference.js';
import {
    save_pathway_config,
    savePathwayConfigDefinition,
} from './functions/save_pathway_config.js';
import {
    save_pathway_facts,
    savePathwayFactsDefinition,
} from './functions/save_pathway_facts.js';
import {
    recommend_goals,
    recommendGoalsDefinition,
} from './functions/recommend_goals.js';
import {
    recommend_pathway,
    recommendPathwayDefinition,
} from './functions/recommend_pathway.js';
import {
    reconcile_trip_leg,
    reconcileTripLegDefinition,
} from './functions/reconcile_trip_leg.js';
import {
    record_manual_fallback,
    recordManualFallbackDefinition,
} from './functions/record_manual_fallback.js';
import {
    record_spot_offer,
    recordSpotOfferDefinition,
} from './functions/record_spot_offer.js';
import {
    record_training,
    recordTrainingDefinition,
} from './functions/record_training.js';
import {
    register_household,
    registerHouseholdDefinition,
} from './functions/register_household.js';
import {
    register_bocw_enrolment,
    registerBocwEnrolmentDefinition,
} from './functions/register_bocw_enrolment.js';
import {
    register_mela,
    registerMelaDefinition,
} from './functions/register_mela.js';
import {
    resolve_duplicate,
    resolveDuplicateDefinition,
} from './functions/resolve_duplicate.js';
import {
    resolve_sync_conflict,
    resolveSyncConflictDefinition,
} from './functions/resolve_sync_conflict.js';
import {
    return_bocw_enrolment,
    returnBocwEnrolmentDefinition,
} from './functions/return_bocw_enrolment.js';
import {
    run_governed_query,
    runGovernedQueryDefinition,
} from './functions/run_governed_query.js';
import {
    run_mis_summary,
    runMisSummaryDefinition,
} from './functions/run_mis_summary.js';
import {
    save_counselling,
    saveCounsellingDefinition,
} from './functions/save_counselling.js';
import {
    save_counselling_session,
    saveCounsellingSessionDefinition,
} from './functions/save_counselling_session.js';
import {
    schedule_counselling,
    scheduleCounsellingDefinition,
} from './functions/schedule_counselling.js';
import {
    set_worker_work_status,
    setWorkerWorkStatusDefinition,
} from './functions/set_worker_work_status.js';
import { save_plan, savePlanDefinition } from './functions/save_plan.js';
import {
    send_notification,
    sendNotificationDefinition,
} from './functions/send_notification.js';
import {
    sync_field_visit,
    syncFieldVisitDefinition,
} from './functions/sync_field_visit.js';
import {
    verify_bocw_enrolment,
    verifyBocwEnrolmentDefinition,
} from './functions/verify_bocw_enrolment.js';
import { workerFunctionRegistry } from './functions/worker_registry.js';
import {
    apply_staff_action,
    ask_worker_scheme,
    confirm_worker_request,
    download_worker_document,
    export_worker_privacy,
    get_current_worker,
    get_worker_availability,
    get_worker_consent,
    get_worker_corrections,
    get_worker_counselling,
    get_worker_document,
    get_worker_family_member,
    get_worker_help,
    get_worker_home,
    get_worker_job,
    get_worker_job_mela,
    get_worker_message,
    get_worker_nav,
    get_worker_offers,
    get_worker_privacy,
    get_worker_request,
    get_worker_scheme,
    get_worker_training,
    list_worker_documents,
    list_worker_family,
    list_worker_family_requests,
    list_worker_grievances,
    list_worker_jobs,
    list_worker_messages,
    list_worker_requests,
    list_worker_schemes,
    list_worker_updates,
    mark_worker_job_interest,
    mark_worker_message,
    mark_worker_updates,
    register_worker_job_mela,
    save_worker_accident,
    save_worker_availability,
    save_worker_consent,
    save_worker_correction,
    save_worker_counselling,
    save_worker_family_request,
    save_worker_grievance,
    save_worker_offer,
    save_worker_privacy,
    update_current_worker,
    withdraw_worker_privacy,
} from './functions/worker_api.js';

function executeRegister(args: Record<string, unknown>): Promise<unknown> {
    return register_household({
        dataSource: args.dataSource,
        full_name: args.full_name,
        phone: args.phone,
        date_of_birth: args.date_of_birth,
        gender: args.gender,
        age: args.age,
        state: args.state,
        district: args.district,
        training_centre: args.training_centre,
        address: args.address,
        location: args.location,
        trade: args.trade,
        bocw_registration_no: args.bocw_registration_no,
        bocw_registration_status: args.bocw_registration_status,
        education: args.education,
        aadhaar_number: args.aadhaar_number,
        aadhaar_last4: args.aadhaar_last4,
        father_name: args.father_name,
        candidate_photo: args.candidate_photo,
        aadhaar_photo: args.aadhaar_photo,
        house_type: args.house_type,
        monthly_income: args.monthly_income,
        ration_card: args.ration_card,
        bank_account: args.bank_account,
        children_in_school: args.children_in_school,
        health_cover: args.health_cover,
        migration: args.migration,
        family: args.family,
    });
}

function executeResolve(args: Record<string, unknown>): Promise<unknown> {
    return resolve_duplicate({
        dataSource: args.dataSource,
        worker_id: args.worker_id,
        decision: args.decision,
        reason: args.reason,
    });
}

function executeMatch(args: Record<string, unknown>): Promise<unknown> {
    return match_schemes({
        dataSource: args.dataSource,
        worker_id: args.worker_id,
    });
}

function executeSavePlan(args: Record<string, unknown>): Promise<unknown> {
    return save_plan({
        dataSource: args.dataSource,
        worker_id: args.worker_id,
        plan: args.plan,
        otp: args.otp,
    });
}

function executeRecommendGoals(args: Record<string, unknown>): Promise<unknown> {
    return recommend_goals({
        dataSource: args.dataSource,
        worker_id: args.worker_id,
    });
}

function executeCheckBocw(args: Record<string, unknown>): Promise<unknown> {
    return check_bocw({
        dataSource: args.dataSource,
        bocw_registration_no: args.bocw_registration_no,
        full_name: args.full_name,
        phone: args.phone,
    });
}

function executeSync(args: Record<string, unknown>): Promise<unknown> {
    return sync_field_visit({
        dataSource: args.dataSource,
        client_id: args.client_id,
        worker_id: args.worker_id,
        worksite_id: args.worksite_id,
        visit_type: args.visit_type,
        note: args.note,
        attendance: args.attendance,
        source: args.source,
        captured_at: args.captured_at,
        district: args.district,
    });
}

function executeConflict(args: Record<string, unknown>): Promise<unknown> {
    return resolve_sync_conflict({
        dataSource: args.dataSource,
        client_id: args.client_id,
        decision: args.decision,
    });
}

function executeRaise(args: Record<string, unknown>): Promise<unknown> {
    return raise_referral({
        dataSource: args.dataSource,
        worker_id: args.worker_id,
        dependent_name: args.dependent_name,
        scheme_name: args.scheme_name,
        district: args.district,
        due_at: args.due_at,
    });
}

function executeDeficiency(args: Record<string, unknown>): Promise<unknown> {
    return fix_deficiency({
        dataSource: args.dataSource,
        referral_id: args.referral_id,
        deficiency: args.deficiency,
        action: args.action,
    });
}

function executeFallback(args: Record<string, unknown>): Promise<unknown> {
    return record_manual_fallback({
        dataSource: args.dataSource,
        referral_id: args.referral_id,
        acknowledgement: args.acknowledgement,
    });
}

function executeEscalate(args: Record<string, unknown>): Promise<unknown> {
    return escalate_referral({
        dataSource: args.dataSource,
        referral_id: args.referral_id,
    });
}

function executeClose(args: Record<string, unknown>): Promise<unknown> {
    return close_referral({
        dataSource: args.dataSource,
        referral_id: args.referral_id,
        decision: args.decision,
        closure: args.closure,
    });
}

function executeMela(args: Record<string, unknown>): Promise<unknown> {
    return register_mela({
        dataSource: args.dataSource,
        job_mela_id: args.job_mela_id,
        worker_id: args.worker_id,
        preferred_employers: args.preferred_employers,
    });
}

function executeOffer(args: Record<string, unknown>): Promise<unknown> {
    return record_spot_offer({
        dataSource: args.dataSource,
        placement_id: args.placement_id,
        role: args.role,
        wage: args.wage,
        worksite: args.worksite,
    });
}

function executeTraining(args: Record<string, unknown>): Promise<unknown> {
    return record_training({
        dataSource: args.dataSource,
        placement_id: args.placement_id,
        training: args.training,
    });
}

function executeTrip(args: Record<string, unknown>): Promise<unknown> {
    return authorise_trip({
        dataSource: args.dataSource,
        placement_id: args.placement_id,
        trip_code: args.trip_code,
        manifest_count: args.manifest_count,
    });
}

function executeLeg(args: Record<string, unknown>): Promise<unknown> {
    return reconcile_trip_leg({
        dataSource: args.dataSource,
        placement_id: args.placement_id,
        leg: args.leg,
        count: args.count,
    });
}

function executeCounselling(args: Record<string, unknown>): Promise<unknown> {
    return save_counselling({
        dataSource: args.dataSource,
        worker_id: args.worker_id,
        dependent_id: args.dependent_id,
        counsellor_name: args.counsellor_name,
        notes: args.notes,
        chosen_path: args.chosen_path,
        referral_code: args.referral_code,
        milestones: args.milestones,
        follow_up: args.follow_up,
        outcome: args.outcome,
    });
}

function executeReadCounsellingPreference(
    args: Record<string, unknown>,
): Promise<unknown> {
    return read_counselling_preference({
        dataSource: args.dataSource,
        worker_id: args.worker_id,
        dependent_id: args.dependent_id,
    });
}

function executeReferCounselling(args: Record<string, unknown>): Promise<unknown> {
    return refer_counselling({
        dataSource: args.dataSource,
        worker_id: args.worker_id,
        dependent_id: args.dependent_id,
        session_mode: args.session_mode,
        ilac_centre: args.ilac_centre,
        referred_by: args.referred_by,
    });
}

function executeReadCounsellorHome(
    args: Record<string, unknown>,
): Promise<unknown> {
    return read_counsellor_home({
        dataSource: args.dataSource,
    });
}

function executeScheduleCounselling(
    args: Record<string, unknown>,
): Promise<unknown> {
    return schedule_counselling({
        dataSource: args.dataSource,
        counselling_id: args.counselling_id,
        session_date: args.session_date,
        session_time: args.session_time,
    });
}

function executeSaveCounsellingSession(
    args: Record<string, unknown>,
): Promise<unknown> {
    return save_counselling_session({
        dataSource: args.dataSource,
        counselling_id: args.counselling_id,
        interests: args.interests,
        constraints: args.constraints,
        chosen_path: args.chosen_path,
        notes: args.notes,
    });
}

function executeRaiseVocationalReferral(
    args: Record<string, unknown>,
): Promise<unknown> {
    return raise_vocational_referral({
        dataSource: args.dataSource,
        counselling_id: args.counselling_id,
        institute: args.institute,
        course: args.course,
        admission_window: args.admission_window,
        seat_type: args.seat_type,
        board_support: args.board_support,
        documents: args.documents,
    });
}

function executeRecordCounsellingFollowUp(
    args: Record<string, unknown>,
): Promise<unknown> {
    return record_counselling_follow_up({
        dataSource: args.dataSource,
        counselling_id: args.counselling_id,
        follow_up: args.follow_up,
        outcome: args.outcome,
        milestones: args.milestones,
    });
}

function executeRecommend(args: Record<string, unknown>): Promise<unknown> {
    return recommend_pathway({
        dataSource: args.dataSource,
        from_code: args.from_code,
        to_code: args.to_code,
        counselling_id: args.counselling_id,
    });
}

function executeConfirmPath(args: Record<string, unknown>): Promise<unknown> {
    return confirm_pathway({
        dataSource: args.dataSource,
        counselling_id: args.counselling_id,
        path: args.path,
        weeks: args.weeks,
    });
}

function executeReadCounsellorAvailability(
    args: Record<string, unknown>,
): Promise<unknown> {
    return read_counsellor_availability({
        dataSource: args.dataSource,
        counsellor_name: args.counsellor_name,
    });
}

function executeSaveCounsellorAvailability(
    args: Record<string, unknown>,
): Promise<unknown> {
    return save_counsellor_availability({
        dataSource: args.dataSource,
        weekly_slots: args.weekly_slots,
        unavailable_dates: args.unavailable_dates,
        modes: args.modes,
        centres: args.centres,
        counsellor_name: args.counsellor_name,
    });
}

function executeSaveCounsellingSessionPreference(
    args: Record<string, unknown>,
): Promise<unknown> {
    return save_counselling_session_preference({
        dataSource: args.dataSource,
        worker_id: args.worker_id,
        days: args.days,
        slots: args.slots,
        mode: args.mode,
    });
}

function executeReadCounsellingScheduleConfig(
    args: Record<string, unknown>,
): Promise<unknown> {
    return read_counselling_schedule_config({
        dataSource: args.dataSource,
    });
}

function executeSaveCounsellingScheduleConfig(
    args: Record<string, unknown>,
): Promise<unknown> {
    return save_counselling_schedule_config({
        dataSource: args.dataSource,
        week_start: args.week_start,
        week_end: args.week_end,
        value_order: args.value_order,
        owner_limit_per_value: args.owner_limit_per_value,
        default_capacity: args.default_capacity,
        capacities: args.capacities,
        constraints: args.constraints,
        enabled: args.enabled,
        title: args.title,
    });
}

function executeReadCounsellingScheduleSlots(
    args: Record<string, unknown>,
): Promise<unknown> {
    return read_counselling_schedule_slots({
        dataSource: args.dataSource,
        counselling_id: args.counselling_id,
    });
}

function executeProposeCounsellingSchedule(
    args: Record<string, unknown>,
): Promise<unknown> {
    return propose_counselling_schedule({
        dataSource: args.dataSource,
        week_start: args.week_start,
    });
}

function executeConfirmCounsellingSchedule(
    args: Record<string, unknown>,
): Promise<unknown> {
    return confirm_counselling_schedule({
        dataSource: args.dataSource,
        run_id: args.run_id,
    });
}

function executeRejectCounsellingSchedule(
    args: Record<string, unknown>,
): Promise<unknown> {
    return reject_counselling_schedule({
        dataSource: args.dataSource,
        run_id: args.run_id,
        reason: args.reason,
    });
}

function executeReadPathwayConfig(
    args: Record<string, unknown>,
): Promise<unknown> {
    return read_pathway_config({
        dataSource: args.dataSource,
    });
}

function executeSavePathwayConfig(
    args: Record<string, unknown>,
): Promise<unknown> {
    return save_pathway_config({
        dataSource: args.dataSource,
        qualifications: args.qualifications,
        skill_links: args.skill_links,
        start_rules: args.start_rules,
        goal_rules: args.goal_rules,
        algorithm: args.algorithm,
        heuristic_mode: args.heuristic_mode,
        compare: args.compare,
    });
}

function executeReadPathwayContext(
    args: Record<string, unknown>,
): Promise<unknown> {
    return read_pathway_context({
        dataSource: args.dataSource,
        counselling_id: args.counselling_id,
    });
}

function executeSavePathwayFacts(
    args: Record<string, unknown>,
): Promise<unknown> {
    return save_pathway_facts({
        dataSource: args.dataSource,
        counselling_id: args.counselling_id,
        interests: args.interests,
        constraints: args.constraints,
        from_code: args.from_code,
        to_code: args.to_code,
    });
}

function executeSummary(args: Record<string, unknown>): Promise<unknown> {
    return run_mis_summary({
        dataSource: args.dataSource,
        scope: args.scope,
        district: args.district,
        role: args.role,
        period: args.period,
    });
}

function executeQuery(args: Record<string, unknown>): Promise<unknown> {
    return run_governed_query({
        dataSource: args.dataSource,
        scope: args.scope,
        district: args.district,
        subject: args.subject,
        role: args.role,
        metric: args.metric,
        scheme: args.scheme,
        group_by: args.group_by,
        period: args.period,
    });
}

function executeMisRecords(args: Record<string, unknown>): Promise<unknown> {
    return read_mis_records({
        dataSource: args.dataSource,
        scope: args.scope,
        district: args.district,
        role: args.role,
        subject: args.subject,
        status: args.status,
        q: args.q,
    });
}

function executeMisAudit(args: Record<string, unknown>): Promise<unknown> {
    return record_mis_audit({
        dataSource: args.dataSource,
        role: args.role,
        action: args.action,
        record_type: args.record_type,
        record_id: args.record_id,
        detail: args.detail,
        result: args.result,
        scope: args.scope,
        district: args.district,
    });
}

function executeReferBocw(args: Record<string, unknown>): Promise<unknown> {
    return refer_bocw_enrolment({
        dataSource: args.dataSource,
        worker_id: args.worker_id,
        staff_name: args.staff_name,
        documents: args.documents,
    });
}

function executeVerifyBocw(args: Record<string, unknown>): Promise<unknown> {
    return verify_bocw_enrolment({
        dataSource: args.dataSource,
        bocw_enrolment_id: args.bocw_enrolment_id,
        role: args.role,
    });
}

function executeReturnBocw(args: Record<string, unknown>): Promise<unknown> {
    return return_bocw_enrolment({
        dataSource: args.dataSource,
        bocw_enrolment_id: args.bocw_enrolment_id,
        reason: args.reason,
        role: args.role,
    });
}

function executeRegisterBocw(args: Record<string, unknown>): Promise<unknown> {
    return register_bocw_enrolment({
        dataSource: args.dataSource,
        bocw_enrolment_id: args.bocw_enrolment_id,
        role: args.role,
    });
}

function executePropose(args: Record<string, unknown>): Promise<unknown> {
    return propose_batch_schedule({
        dataSource: args.dataSource,
    });
}

function executeConfirmSchedule(args: Record<string, unknown>): Promise<unknown> {
    return confirm_batch_schedule({
        dataSource: args.dataSource,
    });
}

function executeReadStaffHome(args: Record<string, unknown>): Promise<unknown> {
    return read_staff_home({
        dataSource: args.dataSource,
        assignment_key: args.assignment_key,
    });
}

function executeSetWorkStatus(args: Record<string, unknown>): Promise<unknown> {
    return set_worker_work_status({
        dataSource: args.dataSource,
        worker_id: args.worker_id,
        work_status: args.work_status,
    });
}

function executeListWorkerHousehold(
    args: Record<string, unknown>,
): Promise<unknown> {
    return list_worker_household({
        dataSource: args.dataSource,
        worker_id: args.worker_id,
    });
}

function executeGetReferral(args: Record<string, unknown>): Promise<unknown> {
    return get_referral({
        dataSource: args.dataSource,
        referral_id: args.referral_id,
    });
}

function executeReadReferralClockConfig(
    args: Record<string, unknown>,
): Promise<unknown> {
    return read_referral_clock_config({
        dataSource: args.dataSource,
    });
}

function executeUpdateReferralClockConfig(
    args: Record<string, unknown>,
): Promise<unknown> {
    return update_referral_clock_config({
        dataSource: args.dataSource,
        resolve_in_days: args.resolve_in_days,
        due_soon_days: args.due_soon_days,
    });
}

function executeListCounsellingCases(
    args: Record<string, unknown>,
): Promise<unknown> {
    return list_counselling_cases_records({
        dataSource: args.dataSource,
        page: args.page,
        limit: args.limit,
        search: args.search,
        sortBy: args.sortBy,
        sortOrder: args.sortOrder,
        worker_id: args.worker_id,
        dependent_id: args.dependent_id,
    });
}

function executeSendNotification(args: Record<string, unknown>): Promise<unknown> {
    return send_notification({
        dataSource: args.dataSource,
        recipient: args.recipient,
        kind: args.kind,
        title: args.title,
        body: args.body,
        resource_type: args.resource_type,
        resource_id: args.resource_id,
    });
}

const functionRegistry = {
    register_household: {
        definition: registerHouseholdDefinition,
        execute: executeRegister,
    },
    resolve_duplicate: {
        definition: resolveDuplicateDefinition,
        execute: executeResolve,
    },
    match_schemes: {
        definition: matchSchemesDefinition,
        execute: executeMatch,
    },
    save_plan: {
        definition: savePlanDefinition,
        execute: executeSavePlan,
    },
    recommend_goals: {
        definition: recommendGoalsDefinition,
        execute: executeRecommendGoals,
    },
    check_bocw: {
        definition: checkBocwDefinition,
        execute: executeCheckBocw,
    },
    sync_field_visit: {
        definition: syncFieldVisitDefinition,
        execute: executeSync,
    },
    resolve_sync_conflict: {
        definition: resolveSyncConflictDefinition,
        execute: executeConflict,
    },
    raise_referral: {
        definition: raiseReferralDefinition,
        execute: executeRaise,
    },
    fix_deficiency: {
        definition: fixDeficiencyDefinition,
        execute: executeDeficiency,
    },
    record_manual_fallback: {
        definition: recordManualFallbackDefinition,
        execute: executeFallback,
    },
    escalate_referral: {
        definition: escalateReferralDefinition,
        execute: executeEscalate,
    },
    close_referral: {
        definition: closeReferralDefinition,
        execute: executeClose,
    },
    register_mela: {
        definition: registerMelaDefinition,
        execute: executeMela,
    },
    record_spot_offer: {
        definition: recordSpotOfferDefinition,
        execute: executeOffer,
    },
    record_training: {
        definition: recordTrainingDefinition,
        execute: executeTraining,
    },
    authorise_trip: {
        definition: authoriseTripDefinition,
        execute: executeTrip,
    },
    reconcile_trip_leg: {
        definition: reconcileTripLegDefinition,
        execute: executeLeg,
    },
    save_counselling: {
        definition: saveCounsellingDefinition,
        execute: executeCounselling,
    },
    read_counselling_preference: {
        definition: readCounsellingPreferenceDefinition,
        execute: executeReadCounsellingPreference,
    },
    refer_counselling: {
        definition: referCounsellingDefinition,
        execute: executeReferCounselling,
    },
    read_counsellor_home: {
        definition: readCounsellorHomeDefinition,
        execute: executeReadCounsellorHome,
    },
    schedule_counselling: {
        definition: scheduleCounsellingDefinition,
        execute: executeScheduleCounselling,
    },
    save_counselling_session: {
        definition: saveCounsellingSessionDefinition,
        execute: executeSaveCounsellingSession,
    },
    raise_vocational_referral: {
        definition: raiseVocationalReferralDefinition,
        execute: executeRaiseVocationalReferral,
    },
    record_counselling_follow_up: {
        definition: recordCounsellingFollowUpDefinition,
        execute: executeRecordCounsellingFollowUp,
    },
    recommend_pathway: {
        definition: recommendPathwayDefinition,
        execute: executeRecommend,
    },
    confirm_pathway: {
        definition: confirmPathwayDefinition,
        execute: executeConfirmPath,
    },
    read_counsellor_availability: {
        definition: readCounsellorAvailabilityDefinition,
        execute: executeReadCounsellorAvailability,
    },
    save_counsellor_availability: {
        definition: saveCounsellorAvailabilityDefinition,
        execute: executeSaveCounsellorAvailability,
    },
    save_counselling_session_preference: {
        definition: saveCounsellingSessionPreferenceDefinition,
        execute: executeSaveCounsellingSessionPreference,
    },
    read_counselling_schedule_config: {
        definition: readCounsellingScheduleConfigDefinition,
        execute: executeReadCounsellingScheduleConfig,
    },
    save_counselling_schedule_config: {
        definition: saveCounsellingScheduleConfigDefinition,
        execute: executeSaveCounsellingScheduleConfig,
    },
    read_counselling_schedule_slots: {
        definition: readCounsellingScheduleSlotsDefinition,
        execute: executeReadCounsellingScheduleSlots,
    },
    propose_counselling_schedule: {
        definition: proposeCounsellingScheduleDefinition,
        execute: executeProposeCounsellingSchedule,
    },
    confirm_counselling_schedule: {
        definition: confirmCounsellingScheduleDefinition,
        execute: executeConfirmCounsellingSchedule,
    },
    reject_counselling_schedule: {
        definition: rejectCounsellingScheduleDefinition,
        execute: executeRejectCounsellingSchedule,
    },
    read_pathway_config: {
        definition: readPathwayConfigDefinition,
        execute: executeReadPathwayConfig,
    },
    save_pathway_config: {
        definition: savePathwayConfigDefinition,
        execute: executeSavePathwayConfig,
    },
    read_pathway_context: {
        definition: readPathwayContextDefinition,
        execute: executeReadPathwayContext,
    },
    save_pathway_facts: {
        definition: savePathwayFactsDefinition,
        execute: executeSavePathwayFacts,
    },
    run_mis_summary: {
        definition: runMisSummaryDefinition,
        execute: executeSummary,
    },
    run_governed_query: {
        definition: runGovernedQueryDefinition,
        execute: executeQuery,
    },
    read_mis_records: {
        definition: readMisRecordsDefinition,
        execute: executeMisRecords,
    },
    record_mis_audit: {
        definition: recordMisAuditDefinition,
        execute: executeMisAudit,
    },
    refer_bocw_enrolment: {
        definition: referBocwEnrolmentDefinition,
        execute: executeReferBocw,
    },
    verify_bocw_enrolment: {
        definition: verifyBocwEnrolmentDefinition,
        execute: executeVerifyBocw,
    },
    return_bocw_enrolment: {
        definition: returnBocwEnrolmentDefinition,
        execute: executeReturnBocw,
    },
    register_bocw_enrolment: {
        definition: registerBocwEnrolmentDefinition,
        execute: executeRegisterBocw,
    },
    propose_batch_schedule: {
        definition: proposeBatchScheduleDefinition,
        execute: executePropose,
    },
    confirm_batch_schedule: {
        definition: confirmBatchScheduleDefinition,
        execute: executeConfirmSchedule,
    },
    read_staff_home: {
        definition: readStaffHomeDefinition,
        execute: executeReadStaffHome,
    },
    set_worker_work_status: {
        definition: setWorkerWorkStatusDefinition,
        execute: executeSetWorkStatus,
    },
    send_notification: {
        definition: sendNotificationDefinition,
        execute: executeSendNotification,
    },
    list_worker_household: {
        definition: listWorkerHouseholdDefinition,
        execute: executeListWorkerHousehold,
    },
    get_referral: {
        definition: getReferralDefinition,
        execute: executeGetReferral,
    },
    read_referral_clock_config: {
        definition: readReferralClockConfigDefinition,
        execute: executeReadReferralClockConfig,
    },
    update_referral_clock_config: {
        definition: updateReferralClockConfigDefinition,
        execute: executeUpdateReferralClockConfig,
    },
    list_counselling_cases: {
        definition: listCounsellingCasesDefinition,
        execute: executeListCounsellingCases,
    },
    ...workerFunctionRegistry,
} satisfies Record<string, RegisteredFunction>;

const functionDefinitions: FunctionDefinition[] = [];

for (const entry of Object.values(functionRegistry)) {
    functionDefinitions.push(entry.definition);
}

export {
    apply_staff_action,
    ask_worker_scheme,
    authorise_trip,
    check_bocw,
    close_referral,
    confirm_batch_schedule,
    confirm_counselling_schedule,
    confirm_pathway,
    confirm_worker_request,
    download_worker_document,
    escalate_referral,
    export_worker_privacy,
    fix_deficiency,
    functionDefinitions,
    functionRegistry,
    get_current_worker,
    get_referral,
    get_worker_availability,
    get_worker_consent,
    get_worker_corrections,
    get_worker_counselling,
    get_worker_document,
    get_worker_family_member,
    get_worker_help,
    get_worker_home,
    get_worker_job,
    get_worker_job_mela,
    get_worker_message,
    get_worker_nav,
    get_worker_offers,
    get_worker_privacy,
    get_worker_request,
    get_worker_scheme,
    get_worker_training,
    list_worker_documents,
    list_worker_family,
    list_worker_family_requests,
    list_worker_grievances,
    list_worker_jobs,
    list_worker_messages,
    list_worker_requests,
    list_worker_schemes,
    list_worker_updates,
    mark_worker_job_interest,
    mark_worker_message,
    mark_worker_updates,
    match_schemes,
    propose_batch_schedule,
    propose_counselling_schedule,
    raise_referral,
    raise_vocational_referral,
    read_counsellor_home,
    list_counselling_cases,
    list_worker_household,
    read_counselling_case,
    read_counselling_preference,
    read_counsellor_availability,
    read_counselling_schedule_config,
    read_counselling_schedule_slots,
    read_pathway_config,
    read_pathway_context,
    read_mis_records,
    read_referral_clock_config,
    read_staff_home,
    recommend_goals,
    recommend_pathway,
    record_counselling_follow_up,
    reject_counselling_schedule,
    record_mis_audit,
    refer_bocw_enrolment,
    refer_counselling,
    reconcile_trip_leg,
    record_manual_fallback,
    record_spot_offer,
    record_training,
    register_bocw_enrolment,
    register_household,
    register_mela,
    register_worker_job_mela,
    resolve_duplicate,
    resolve_sync_conflict,
    return_bocw_enrolment,
    run_governed_query,
    run_mis_summary,
    save_counselling,
    save_counselling_session,
    save_counsellor_availability,
    save_counselling_schedule_config,
    save_counselling_session_preference,
    save_pathway_config,
    save_pathway_facts,
    save_plan,
    save_worker_accident,
    save_worker_availability,
    save_worker_consent,
    save_worker_correction,
    save_worker_counselling,
    save_worker_family_request,
    save_worker_grievance,
    save_worker_offer,
    save_worker_privacy,
    schedule_counselling,
    send_notification,
    set_worker_work_status,
    sync_field_visit,
    update_current_worker,
    update_referral_clock_config,
    verify_bocw_enrolment,
    withdraw_worker_privacy,
};
