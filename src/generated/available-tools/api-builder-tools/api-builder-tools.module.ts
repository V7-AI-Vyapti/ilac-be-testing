import { Module } from '@nestjs/common';
import {
    apiBuilderApiControllers,
    apiBuilderApiServices,
} from '@available-tools/api-builder-tools/api-builder-api';

@Module({
    imports: [],
    controllers: [...apiBuilderApiControllers],
    providers: [...apiBuilderApiServices],
    exports: [...apiBuilderApiServices],
})
export class ApiBuilderToolsModule {}
