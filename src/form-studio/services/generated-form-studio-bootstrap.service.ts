import { Inject, Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { bindFormStudioDataSource } from '../utils/can-configure-studio.util';

@Injectable()
class GeneratedFormStudioBootstrapService {
    constructor(
        @Inject(DataSource)
        dataSource: DataSource,
    ) {
        bindFormStudioDataSource(dataSource);
    }
}

export { GeneratedFormStudioBootstrapService };
