import { Module } from '@nestjs/common';
import { DecisionEnginesModule } from '@vyapti/decision-engines';
import { GENERATED_DECISION_ENGINE_CONFIG } from './decision-engines.config';
import { createGeneratedDecisionEnginePersistenceAdapter } from './persistence/generated-decision-engine-persistence.adapter';
import { GeneratedDecisionEnginesBootstrapService } from './services/generated-decision-engines-bootstrap.service';
import { canConfigureEngine } from './utils/can-configure-engine.util';

@Module({
    imports: [
        DecisionEnginesModule.forRoot({
            routePrefix: GENERATED_DECISION_ENGINE_CONFIG.ROUTE_PREFIX,
            persistence: createGeneratedDecisionEnginePersistenceAdapter(),
            canConfigureEngine,
        }),
    ],
    providers: [GeneratedDecisionEnginesBootstrapService],
})
class GeneratedDecisionEnginesModule {}

export { GeneratedDecisionEnginesModule };
