import type { RegisteredFunction } from '@vyapti/core/function-library';
import {
    applyStaffActionDefinition,
    apply_staff_action,
    askWorkerSchemeDefinition,
    ask_worker_scheme,
    confirmWorkerRequestDefinition,
    confirm_worker_request,
    downloadWorkerDocumentDefinition,
    download_worker_document,
    exportWorkerPrivacyDefinition,
    export_worker_privacy,
    getCurrentWorkerDefinition,
    getWorkerAvailabilityDefinition,
    getWorkerConsentDefinition,
    getWorkerCorrectionsDefinition,
    getWorkerCounsellingDefinition,
    getWorkerDocumentDefinition,
    getWorkerFamilyMemberDefinition,
    getWorkerHelpDefinition,
    getWorkerHomeDefinition,
    getWorkerJobDefinition,
    getWorkerJobMelaDefinition,
    getWorkerMessageDefinition,
    getWorkerNavDefinition,
    getWorkerOffersDefinition,
    getWorkerPrivacyDefinition,
    getWorkerRequestDefinition,
    getWorkerSchemeDefinition,
    getWorkerTrainingDefinition,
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
    listWorkerDocumentsDefinition,
    listWorkerFamilyDefinition,
    listWorkerFamilyRequestsDefinition,
    listWorkerGrievancesDefinition,
    listWorkerJobsDefinition,
    listWorkerMessagesDefinition,
    listWorkerRequestsDefinition,
    listWorkerSchemesDefinition,
    listWorkerUpdatesDefinition,
    list_worker_documents,
    list_worker_family,
    list_worker_family_requests,
    list_worker_grievances,
    list_worker_jobs,
    list_worker_messages,
    list_worker_requests,
    list_worker_schemes,
    list_worker_updates,
    markWorkerJobInterestDefinition,
    markWorkerMessageDefinition,
    markWorkerUpdatesDefinition,
    mark_worker_job_interest,
    mark_worker_message,
    mark_worker_updates,
    registerWorkerJobMelaDefinition,
    register_worker_job_mela,
    saveWorkerAccidentDefinition,
    saveWorkerAvailabilityDefinition,
    saveWorkerConsentDefinition,
    saveWorkerCorrectionDefinition,
    saveWorkerCounsellingDefinition,
    saveWorkerFamilyRequestDefinition,
    saveWorkerGrievanceDefinition,
    saveWorkerOfferDefinition,
    saveWorkerPrivacyDefinition,
    save_worker_accident,
    save_worker_availability,
    save_worker_consent,
    save_worker_correction,
    save_worker_counselling,
    save_worker_family_request,
    save_worker_grievance,
    save_worker_offer,
    save_worker_privacy,
    updateCurrentWorkerDefinition,
    update_current_worker,
    withdrawWorkerPrivacyDefinition,
    withdraw_worker_privacy,
} from './worker_api.js';

function executeGetCurrentWorker(args: Record<string, unknown>): Promise<unknown> {
    return get_current_worker({ dataSource: args.dataSource });
}

function executeUpdateCurrentWorker(args: Record<string, unknown>): Promise<unknown> {
    return update_current_worker({ dataSource: args.dataSource, lang: args.lang });
}

function executeGetWorkerHome(args: Record<string, unknown>): Promise<unknown> {
    return get_worker_home({ dataSource: args.dataSource });
}

function executeGetWorkerNav(args: Record<string, unknown>): Promise<unknown> {
    return get_worker_nav({ dataSource: args.dataSource });
}

function executeGetWorkerConsent(args: Record<string, unknown>): Promise<unknown> {
    return get_worker_consent({ dataSource: args.dataSource, type: args.type });
}

function executeSaveWorkerConsent(args: Record<string, unknown>): Promise<unknown> {
    return save_worker_consent({
        dataSource: args.dataSource,
        step: args.step,
        consent: args.consent,
        method: args.method,
        otp: args.otp,
        type: args.type,
        refpick: args.refpick,
        key: args.key,
        value: args.value,
    });
}

function executeListWorkerRequests(args: Record<string, unknown>): Promise<unknown> {
    return list_worker_requests({
        dataSource: args.dataSource,
        tab: args.tab,
        page: args.page,
        limit: args.limit,
    });
}

function executeGetWorkerRequest(args: Record<string, unknown>): Promise<unknown> {
    return get_worker_request({
        dataSource: args.dataSource,
        request_id: args.request_id,
    });
}

function executeConfirmWorkerRequest(args: Record<string, unknown>): Promise<unknown> {
    return confirm_worker_request({
        dataSource: args.dataSource,
        request_id: args.request_id,
        action: args.action,
    });
}

function executeListWorkerSchemes(args: Record<string, unknown>): Promise<unknown> {
    return list_worker_schemes({
        dataSource: args.dataSource,
        owner: args.owner,
        q: args.q,
        mine: args.mine,
        page: args.page,
        limit: args.limit,
    });
}

function executeGetWorkerScheme(args: Record<string, unknown>): Promise<unknown> {
    return get_worker_scheme({
        dataSource: args.dataSource,
        scheme_id: args.scheme_id,
    });
}

function executeAskWorkerScheme(args: Record<string, unknown>): Promise<unknown> {
    return ask_worker_scheme({
        dataSource: args.dataSource,
        scheme_id: args.scheme_id,
        note: args.note,
    });
}

function executeListWorkerFamily(args: Record<string, unknown>): Promise<unknown> {
    return list_worker_family({
        dataSource: args.dataSource,
        page: args.page,
        limit: args.limit,
    });
}

function executeGetWorkerFamilyMember(args: Record<string, unknown>): Promise<unknown> {
    return get_worker_family_member({
        dataSource: args.dataSource,
        member_key: args.member_key,
    });
}

function executeListWorkerFamilyRequests(
    args: Record<string, unknown>,
): Promise<unknown> {
    return list_worker_family_requests({
        dataSource: args.dataSource,
        page: args.page,
        limit: args.limit,
    });
}

function executeSaveWorkerFamilyRequest(
    args: Record<string, unknown>,
): Promise<unknown> {
    return save_worker_family_request({
        dataSource: args.dataSource,
        kind: args.kind,
        name: args.name,
        relationship: args.relationship,
        gender: args.gender,
        dob: args.dob,
        occupation: args.occupation,
        education: args.education,
        aadhaar: args.aadhaar,
        note: args.note,
    });
}

function executeGetWorkerCorrections(args: Record<string, unknown>): Promise<unknown> {
    return get_worker_corrections({
        dataSource: args.dataSource,
        page: args.page,
        limit: args.limit,
    });
}

function executeSaveWorkerCorrection(args: Record<string, unknown>): Promise<unknown> {
    return save_worker_correction({
        dataSource: args.dataSource,
        changes: args.changes,
        reason: args.reason,
        field: args.field,
        value: args.value,
    });
}

function executeGetWorkerAvailability(args: Record<string, unknown>): Promise<unknown> {
    return get_worker_availability({ dataSource: args.dataSource });
}

function executeSaveWorkerAvailability(args: Record<string, unknown>): Promise<unknown> {
    return save_worker_availability({
        dataSource: args.dataSource,
        days: args.days,
        slots: args.slots,
        mode: args.mode,
        note: args.note,
    });
}

function executeGetWorkerCounselling(args: Record<string, unknown>): Promise<unknown> {
    return get_worker_counselling({ dataSource: args.dataSource });
}

function executeSaveWorkerCounselling(args: Record<string, unknown>): Promise<unknown> {
    return save_worker_counselling({
        dataSource: args.dataSource,
        action: args.action,
        type: args.type,
        mode: args.mode,
        centre: args.centre,
        when: args.when,
        reason: args.reason,
        message: args.message,
        note: args.note,
    });
}

function executeListWorkerJobs(args: Record<string, unknown>): Promise<unknown> {
    return list_worker_jobs({
        dataSource: args.dataSource,
        page: args.page,
        limit: args.limit,
    });
}

function executeGetWorkerJob(args: Record<string, unknown>): Promise<unknown> {
    return get_worker_job({ dataSource: args.dataSource, job_id: args.job_id });
}

function executeMarkWorkerJobInterest(args: Record<string, unknown>): Promise<unknown> {
    return mark_worker_job_interest({
        dataSource: args.dataSource,
        job_id: args.job_id,
    });
}

function executeGetWorkerJobMela(args: Record<string, unknown>): Promise<unknown> {
    return get_worker_job_mela({ dataSource: args.dataSource });
}

function executeRegisterWorkerJobMela(args: Record<string, unknown>): Promise<unknown> {
    return register_worker_job_mela({
        dataSource: args.dataSource,
        preferred_employers: args.preferred_employers,
    });
}

function executeGetWorkerOffers(args: Record<string, unknown>): Promise<unknown> {
    return get_worker_offers({ dataSource: args.dataSource });
}

function executeSaveWorkerOffer(args: Record<string, unknown>): Promise<unknown> {
    return save_worker_offer({
        dataSource: args.dataSource,
        action: args.action,
        reason: args.reason,
    });
}

function executeListWorkerDocuments(args: Record<string, unknown>): Promise<unknown> {
    return list_worker_documents({
        dataSource: args.dataSource,
        page: args.page,
        limit: args.limit,
    });
}

function executeGetWorkerDocument(args: Record<string, unknown>): Promise<unknown> {
    return get_worker_document({
        dataSource: args.dataSource,
        document_id: args.document_id,
    });
}

function executeDownloadWorkerDocument(args: Record<string, unknown>): Promise<unknown> {
    return download_worker_document({
        dataSource: args.dataSource,
        document_id: args.document_id,
    });
}

function executeGetWorkerTraining(args: Record<string, unknown>): Promise<unknown> {
    return get_worker_training({ dataSource: args.dataSource });
}

function executeListWorkerMessages(args: Record<string, unknown>): Promise<unknown> {
    return list_worker_messages({
        dataSource: args.dataSource,
        channel: args.channel,
        page: args.page,
        limit: args.limit,
    });
}

function executeGetWorkerMessage(args: Record<string, unknown>): Promise<unknown> {
    return get_worker_message({
        dataSource: args.dataSource,
        message_id: args.message_id,
    });
}

function executeMarkWorkerMessage(args: Record<string, unknown>): Promise<unknown> {
    return mark_worker_message({
        dataSource: args.dataSource,
        message_id: args.message_id,
    });
}

function executeListWorkerUpdates(args: Record<string, unknown>): Promise<unknown> {
    return list_worker_updates({
        dataSource: args.dataSource,
        page: args.page,
        limit: args.limit,
    });
}

function executeMarkWorkerUpdates(args: Record<string, unknown>): Promise<unknown> {
    return mark_worker_updates({ dataSource: args.dataSource });
}

function executeGetWorkerHelp(args: Record<string, unknown>): Promise<unknown> {
    return get_worker_help({ dataSource: args.dataSource });
}

function executeListWorkerGrievances(args: Record<string, unknown>): Promise<unknown> {
    return list_worker_grievances({
        dataSource: args.dataSource,
        page: args.page,
        limit: args.limit,
    });
}

function executeSaveWorkerGrievance(args: Record<string, unknown>): Promise<unknown> {
    return save_worker_grievance({
        dataSource: args.dataSource,
        category: args.category,
        detail: args.detail,
        related_request_id: args.related_request_id,
        attachment: args.attachment,
    });
}

function executeSaveWorkerAccident(args: Record<string, unknown>): Promise<unknown> {
    return save_worker_accident({
        dataSource: args.dataSource,
        who: args.who,
        place: args.place,
        hospital: args.hospital,
        schemes: args.schemes,
        detail: args.detail,
    });
}

function executeGetWorkerPrivacy(args: Record<string, unknown>): Promise<unknown> {
    return get_worker_privacy({ dataSource: args.dataSource });
}

function executeSaveWorkerPrivacy(args: Record<string, unknown>): Promise<unknown> {
    return save_worker_privacy({
        dataSource: args.dataSource,
        sms: args.sms,
        wa: args.wa,
        share: args.share,
    });
}

function executeExportWorkerPrivacy(args: Record<string, unknown>): Promise<unknown> {
    return export_worker_privacy({ dataSource: args.dataSource });
}

function executeWithdrawWorkerPrivacy(args: Record<string, unknown>): Promise<unknown> {
    return withdraw_worker_privacy({ dataSource: args.dataSource });
}

function executeApplyStaffAction(args: Record<string, unknown>): Promise<unknown> {
    return apply_staff_action({
        dataSource: args.dataSource,
        action: args.action,
        id: args.id,
        worker_id: args.worker_id,
    });
}

const workerFunctionRegistry = {
    get_current_worker: {
        definition: getCurrentWorkerDefinition,
        execute: executeGetCurrentWorker,
    },
    update_current_worker: {
        definition: updateCurrentWorkerDefinition,
        execute: executeUpdateCurrentWorker,
    },
    get_worker_home: {
        definition: getWorkerHomeDefinition,
        execute: executeGetWorkerHome,
    },
    get_worker_nav: {
        definition: getWorkerNavDefinition,
        execute: executeGetWorkerNav,
    },
    get_worker_consent: {
        definition: getWorkerConsentDefinition,
        execute: executeGetWorkerConsent,
    },
    save_worker_consent: {
        definition: saveWorkerConsentDefinition,
        execute: executeSaveWorkerConsent,
    },
    list_worker_requests: {
        definition: listWorkerRequestsDefinition,
        execute: executeListWorkerRequests,
    },
    get_worker_request: {
        definition: getWorkerRequestDefinition,
        execute: executeGetWorkerRequest,
    },
    confirm_worker_request: {
        definition: confirmWorkerRequestDefinition,
        execute: executeConfirmWorkerRequest,
    },
    list_worker_schemes: {
        definition: listWorkerSchemesDefinition,
        execute: executeListWorkerSchemes,
    },
    get_worker_scheme: {
        definition: getWorkerSchemeDefinition,
        execute: executeGetWorkerScheme,
    },
    ask_worker_scheme: {
        definition: askWorkerSchemeDefinition,
        execute: executeAskWorkerScheme,
    },
    list_worker_family: {
        definition: listWorkerFamilyDefinition,
        execute: executeListWorkerFamily,
    },
    get_worker_family_member: {
        definition: getWorkerFamilyMemberDefinition,
        execute: executeGetWorkerFamilyMember,
    },
    list_worker_family_requests: {
        definition: listWorkerFamilyRequestsDefinition,
        execute: executeListWorkerFamilyRequests,
    },
    save_worker_family_request: {
        definition: saveWorkerFamilyRequestDefinition,
        execute: executeSaveWorkerFamilyRequest,
    },
    get_worker_corrections: {
        definition: getWorkerCorrectionsDefinition,
        execute: executeGetWorkerCorrections,
    },
    save_worker_correction: {
        definition: saveWorkerCorrectionDefinition,
        execute: executeSaveWorkerCorrection,
    },
    get_worker_availability: {
        definition: getWorkerAvailabilityDefinition,
        execute: executeGetWorkerAvailability,
    },
    save_worker_availability: {
        definition: saveWorkerAvailabilityDefinition,
        execute: executeSaveWorkerAvailability,
    },
    get_worker_counselling: {
        definition: getWorkerCounsellingDefinition,
        execute: executeGetWorkerCounselling,
    },
    save_worker_counselling: {
        definition: saveWorkerCounsellingDefinition,
        execute: executeSaveWorkerCounselling,
    },
    list_worker_jobs: {
        definition: listWorkerJobsDefinition,
        execute: executeListWorkerJobs,
    },
    get_worker_job: {
        definition: getWorkerJobDefinition,
        execute: executeGetWorkerJob,
    },
    mark_worker_job_interest: {
        definition: markWorkerJobInterestDefinition,
        execute: executeMarkWorkerJobInterest,
    },
    get_worker_job_mela: {
        definition: getWorkerJobMelaDefinition,
        execute: executeGetWorkerJobMela,
    },
    register_worker_job_mela: {
        definition: registerWorkerJobMelaDefinition,
        execute: executeRegisterWorkerJobMela,
    },
    get_worker_offers: {
        definition: getWorkerOffersDefinition,
        execute: executeGetWorkerOffers,
    },
    save_worker_offer: {
        definition: saveWorkerOfferDefinition,
        execute: executeSaveWorkerOffer,
    },
    list_worker_documents: {
        definition: listWorkerDocumentsDefinition,
        execute: executeListWorkerDocuments,
    },
    get_worker_document: {
        definition: getWorkerDocumentDefinition,
        execute: executeGetWorkerDocument,
    },
    download_worker_document: {
        definition: downloadWorkerDocumentDefinition,
        execute: executeDownloadWorkerDocument,
    },
    get_worker_training: {
        definition: getWorkerTrainingDefinition,
        execute: executeGetWorkerTraining,
    },
    list_worker_messages: {
        definition: listWorkerMessagesDefinition,
        execute: executeListWorkerMessages,
    },
    get_worker_message: {
        definition: getWorkerMessageDefinition,
        execute: executeGetWorkerMessage,
    },
    mark_worker_message: {
        definition: markWorkerMessageDefinition,
        execute: executeMarkWorkerMessage,
    },
    list_worker_updates: {
        definition: listWorkerUpdatesDefinition,
        execute: executeListWorkerUpdates,
    },
    mark_worker_updates: {
        definition: markWorkerUpdatesDefinition,
        execute: executeMarkWorkerUpdates,
    },
    get_worker_help: {
        definition: getWorkerHelpDefinition,
        execute: executeGetWorkerHelp,
    },
    list_worker_grievances: {
        definition: listWorkerGrievancesDefinition,
        execute: executeListWorkerGrievances,
    },
    save_worker_grievance: {
        definition: saveWorkerGrievanceDefinition,
        execute: executeSaveWorkerGrievance,
    },
    save_worker_accident: {
        definition: saveWorkerAccidentDefinition,
        execute: executeSaveWorkerAccident,
    },
    get_worker_privacy: {
        definition: getWorkerPrivacyDefinition,
        execute: executeGetWorkerPrivacy,
    },
    save_worker_privacy: {
        definition: saveWorkerPrivacyDefinition,
        execute: executeSaveWorkerPrivacy,
    },
    export_worker_privacy: {
        definition: exportWorkerPrivacyDefinition,
        execute: executeExportWorkerPrivacy,
    },
    withdraw_worker_privacy: {
        definition: withdrawWorkerPrivacyDefinition,
        execute: executeWithdrawWorkerPrivacy,
    },
    apply_staff_action: {
        definition: applyStaffActionDefinition,
        execute: executeApplyStaffAction,
    },
} satisfies Record<string, RegisteredFunction>;

export { workerFunctionRegistry };
