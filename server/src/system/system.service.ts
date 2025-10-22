import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { System } from './system.entity';
import { Repository } from 'typeorm';

@Injectable()
export class SystemService {
  constructor(
    @InjectRepository(System) private systemRepo: Repository<System>,
  ) {}

  async upsertSystem(data: Partial<System>) {
    return this.systemRepo.save({ id: 1, ...data });
  }

  async storeTokens(access_token: string, bp_token: string) {
    return this.upsertSystem({ access_token, bp_token });
  }

  async getSystemRecord() {
    const systemEntity = await this.systemRepo.findOne({ where: { id: 1 } });
    if (!systemEntity) throw new NotFoundException('System record not found');

    return {
      access_token: systemEntity.access_token,
      bp_token: systemEntity.bp_token,
      login_api: systemEntity.login_api,
      events_list_api: systemEntity.events_list_api,
    };
  }
}
