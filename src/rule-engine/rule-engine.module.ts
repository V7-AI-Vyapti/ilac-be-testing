import { Module } from '@nestjs/common';
import { RuleEngineModule } from '@vyapti/rule-engine';
import { GENERATED_RULE_ENGINE_CONFIG } from './rule-engine.config';
import { createGeneratedRuleEnginePersistenceAdapter } from './persistence/generated-rule-engine-persistence.adapter';
import { GeneratedRuleEngineBootstrapService } from './services/generated-rule-engine-bootstrap.service';
import { canConfigureEngine } from './utils/can-configure-engine.util';

@Module({
    imports: [
        RuleEngineModule.forRoot({
            routePrefix: GENERATED_RULE_ENGINE_CONFIG.ROUTE_PREFIX,
            persistence: createGeneratedRuleEnginePersistenceAdapter(),
            canConfigureEngine,
        }),
    ],
    providers: [GeneratedRuleEngineBootstrapService],
})
class GeneratedRuleEngineModule {}

export { GeneratedRuleEngineModule };
