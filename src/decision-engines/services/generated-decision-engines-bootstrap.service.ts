import { Inject, Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { bindDecisionEngineDataSource } from '../utils/can-configure-engine.util';

@Injectable()
class GeneratedDecisionEnginesBootstrapService {
    constructor(
        @Inject(DataSource)
        dataSource: DataSource,
    ) {
        bindDecisionEngineDataSource(dataSource);
    }
}

export { GeneratedDecisionEnginesBootstrapService };
