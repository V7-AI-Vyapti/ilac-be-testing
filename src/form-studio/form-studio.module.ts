import { Module } from '@nestjs/common';
import { FormStudioModule } from '@vyapti/form-studio';
import { GENERATED_FORM_STUDIO_CONFIG } from './form-studio.config';
import { createGeneratedFormStudioPersistenceAdapter } from './persistence/generated-form-studio-persistence.adapter';
import { GeneratedFormStudioBootstrapService } from './services/generated-form-studio-bootstrap.service';
import { canConfigureStudio } from './utils/can-configure-studio.util';

@Module({
    imports: [
        FormStudioModule.forRoot({
            routePrefix: GENERATED_FORM_STUDIO_CONFIG.ROUTE_PREFIX,
            persistence: createGeneratedFormStudioPersistenceAdapter(),
            canConfigureStudio,
        }),
    ],
    providers: [GeneratedFormStudioBootstrapService],
})
class GeneratedFormStudioModule {}

export { GeneratedFormStudioModule };
