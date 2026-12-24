import { Module } from '@nestjs/common';
import { ResetDbController } from './controller/reset-db.controller';
import { ResetDbService } from './services/reset-db.service';

@Module({
    imports: [],
    controllers: [ResetDbController],
    providers: [ResetDbService],
    exports: [],
})
class DbResetModule {}

export { DbResetModule };
