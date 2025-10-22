import {
  Inject,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Event } from './entities/event.entity';
import { CreateEventDTO } from './dto/create-event.dto';
import { SystemService } from '@/system/system.service';
import axios from 'axios';

export class EventsService {
  /**
   * Returns events where the current time is inclusively between scanning_start and scanning_end.
   */
  async findEventsInScanningWindow(now: Date = new Date()) {
    return this.repo
      .createQueryBuilder('event')
      .where('event.scanning_start <= :now', { now })
      .andWhere('event.scanning_end >= :now', { now })
      .orderBy('event.scanning_start', 'ASC')
      .getMany();
  }
  constructor(
    @InjectRepository(Event) private repo: Repository<Event>,
    private systemService: SystemService,
  ) {}

  create(data: CreateEventDTO) {
    const e = this.repo.create(data as any);
    return this.repo.save(e);
  }

  removeEvent(uuid: string) {
    return this.repo.delete({ uuid });
  }

  async findAll() {
    return this.repo.find({ order: { created_at: 'DESC' } });
  }

  async findOne(uuid: string) {
    const e = await this.repo.findOneBy({ uuid });
    if (!e) throw new NotFoundException('Event not found');
    return e;
  }

  async fetchRemoteEvents() {
    const systemRecord = await this.systemService.getSystemRecord();

    if (!systemRecord.events_list_api)
      throw new Error('Events list API not configured');

    if (!systemRecord.access_token)
      throw new Error('Missing Credentials try to log in again');

    try {
      const response = await axios.get<Event[]>(systemRecord.events_list_api, {
        headers: {
          Authorization: `Bearer ${systemRecord.access_token}`,
        },
      });

      console.log(`✅ Fetched Remote Events: ${response.data.length} events`);

      return response.data;
    } catch (error) {
      console.error('Error fetching remote events:', error);

      if (axios.isAxiosError(error) && error.response) {
        const status = error.response.status;
        const data = error.response.data;
        throw new InternalServerErrorException(
          `Failed to fetch remote events: ${status} - ${JSON.stringify(data)}`,
        );
      }
      throw new InternalServerErrorException('Failed to fetch remote events');
    }
  }
}
