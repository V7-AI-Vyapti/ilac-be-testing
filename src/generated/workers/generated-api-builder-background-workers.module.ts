import { Module } from '@nestjs/common';
import { ApiBuilderToolsModule } from '@available-tools/api-builder-tools/api-builder-tools.module';
import { WorkerQueueInfrastructureModule } from '../../workers/worker-queue-infrastructure.module';

/**
 * API-builder BullMQ processors (codegen):
 * - none
 */

@Module({
    imports: [WorkerQueueInfrastructureModule, ApiBuilderToolsModule],
    providers: [],
    exports: [ApiBuilderToolsModule],
})
export class GeneratedApiBuilderBackgroundWorkersModule {}
