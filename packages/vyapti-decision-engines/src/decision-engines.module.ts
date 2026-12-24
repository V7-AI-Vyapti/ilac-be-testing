import { DynamicModule, Module, type Provider, type Type } from '@nestjs/common';
import { CompareSearchPathsController } from './controller/compare-search-paths.controller.js';
import { EngineConfigurationsController } from './controller/engine-configurations.controller.js';
import { RunsController } from './controller/runs.controller.js';
import { RuntimeController } from './controller/runtime.controller.js';
import { SearchGreedyPathController } from './controller/search-greedy-path.controller.js';
import { ConfigureEngineGuard } from './guards/configure-engine.guard.js';
import { SessionEngineGuard } from './guards/session-engine.guard.js';
import {
    DECISION_ENGINE_MODULE_OPTIONS,
    DECISION_ENGINE_PERSISTENCE_ADAPTER,
} from './decision-engines.tokens.js';
import { CompareSearchPathsService } from './services/compare-search-paths.service.js';
import { EngineStore } from './services/engine-store.service.js';
import { EngineConfigurationsService } from './services/engine-configurations.service.js';
import { RunsService } from './services/runs.service.js';
import { RuntimeService } from './services/runtime.service.js';
import { SearchGreedyPathService } from './services/search-greedy-path.service.js';
import type { DecisionEngineModuleOptions } from './types/module.types.js';
import { applyControllerPath } from './utils/apply-controller-path.util.js';
import { resolveDecisionEngineModuleOptions } from './utils/resolve-module-options.util.js';

const ENGINE_CONTROLLERS: Array<Type<unknown>> = [
    EngineConfigurationsController,
    RuntimeController,
    SearchGreedyPathController,
    CompareSearchPathsController,
    RunsController,
];

const ENGINE_SERVICES: Provider[] = [
    EngineStore,
    EngineConfigurationsService,
    RuntimeService,
    SearchGreedyPathService,
    CompareSearchPathsService,
    RunsService,
    SessionEngineGuard,
    ConfigureEngineGuard,
];

@Module({})
class DecisionEnginesModule {
    static forRoot(options: DecisionEngineModuleOptions): DynamicModule {
        const resolved = resolveDecisionEngineModuleOptions(options);
        applyControllerPath({
            controllers: ENGINE_CONTROLLERS,
            path: resolved.routePrefix,
        });

        return {
            module: DecisionEnginesModule,
            global: false,
            controllers: ENGINE_CONTROLLERS,
            providers: [
                {
                    provide: DECISION_ENGINE_MODULE_OPTIONS,
                    useValue: resolved,
                },
                {
                    provide: DECISION_ENGINE_PERSISTENCE_ADAPTER,
                    useValue: options.persistence,
                },
                ...ENGINE_SERVICES,
            ],
            exports: [
                DECISION_ENGINE_MODULE_OPTIONS,
                DECISION_ENGINE_PERSISTENCE_ADAPTER,
            ],
        };
    }
}

export { DecisionEnginesModule };
