import { Inject, Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { bindRuleEngineDataSource } from '../utils/can-configure-engine.util';

@Injectable()
class GeneratedRuleEngineBootstrapService {
    constructor(
        @Inject(DataSource)
        dataSource: DataSource,
    ) {
        bindRuleEngineDataSource(dataSource);
    }
}

export { GeneratedRuleEngineBootstrapService };
