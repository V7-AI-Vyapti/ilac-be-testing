import { DynamicModule, Module, type Provider, type Type } from '@nestjs/common';
import { PacksController } from './controller/packs.controller.js';
import { RulesController } from './controller/rules.controller.js';
import { RunsController } from './controller/runs.controller.js';
import { RuntimeController } from './controller/runtime.controller.js';
import { ScenariosController } from './controller/scenarios.controller.js';
import { ConfigureEngineGuard } from './guards/configure-engine.guard.js';
import { SessionEngineGuard } from './guards/session-engine.guard.js';
import {
    ENGINE_MODULE_OPTIONS,
    ENGINE_PERSISTENCE_ADAPTER,
} from './rule-engine.tokens.js';
import { PacksService } from './services/packs.service.js';
import { RuleStore } from './services/rule-store.service.js';
import { RulesService } from './services/rules.service.js';
import { RunsService } from './services/runs.service.js';
import { RuntimeService } from './services/runtime.service.js';
import { ScenariosService } from './services/scenarios.service.js';
import type { RuleEngineModuleOptions } from './types/module.types.js';
import { applyControllerPath } from './utils/apply-controller-path.util.js';
import { resolveRuleEngineModuleOptions } from './utils/resolve-module-options.util.js';

const ENGINE_CONTROLLERS: Array<Type<unknown>> = [
    RuntimeController,
    PacksController,
    RulesController,
    ScenariosController,
    RunsController,
];

const ENGINE_SERVICES: Provider[] = [
    RuleStore,
    PacksService,
    RulesService,
    ScenariosService,
    RunsService,
    RuntimeService,
    SessionEngineGuard,
    ConfigureEngineGuard,
];

@Module({})
class RuleEngineModule {
    static forRoot(options: RuleEngineModuleOptions): DynamicModule {
        const resolved = resolveRuleEngineModuleOptions(options);
        applyControllerPath({
            controllers: ENGINE_CONTROLLERS,
            path: resolved.routePrefix,
        });

        return {
            module: RuleEngineModule,
            global: false,
            controllers: ENGINE_CONTROLLERS,
            providers: [
                {
                    provide: ENGINE_MODULE_OPTIONS,
                    useValue: resolved,
                },
                {
                    provide: ENGINE_PERSISTENCE_ADAPTER,
                    useValue: options.persistence,
                },
                ...ENGINE_SERVICES,
            ],
            exports: [ENGINE_MODULE_OPTIONS, ENGINE_PERSISTENCE_ADAPTER],
        };
    }
}

export { RuleEngineModule };
