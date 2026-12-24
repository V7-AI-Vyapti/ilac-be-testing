import { Module } from '@nestjs/common';
import { ApiBuilderToolsModule } from '@available-tools/api-builder-tools/api-builder-tools.module';

@Module({
    imports: [ApiBuilderToolsModule],
})
export class GeneratedApiBuilderApiModule {}
