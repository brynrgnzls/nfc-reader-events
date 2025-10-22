import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { API } from './entities/api.entity';
import { Repository } from 'typeorm';
import { CreateAPIDTO } from './dto/crate-api.dto';
import { QueryAPIDTO } from './dto/query-api.dto';

@Injectable()
export class ApiService {
  constructor(@InjectRepository(API) private apiRepo: Repository<API>) {}

  create(data: CreateAPIDTO) {
    return this.apiRepo.save(data);
  }

  delete(api_id: number) {
    this.apiRepo.update({ id: api_id }, { deleted_at: new Date() });
  }

  async update(api_id: number, data: Partial<CreateAPIDTO>) {
    const api = await this.apiRepo.findOneBy({ id: api_id });
    if (!api) throw new NotFoundException('API not found');
    Object.assign(api, { ...data, updated_at: new Date() });
    return this.apiRepo.save(api);
  }

  async findActiveAPIsToday(): Promise<API[]> {
    const today = new Date();

    return this.apiRepo
      .createQueryBuilder('api')
      .where('api.is_active = :active', { active: true })
      .andWhere('api.deleted_at IS NULL')
      .andWhere(`(api.start_date IS NULL OR api.start_date <= :today)`, {
        today,
      })
      .andWhere(`(api.end_date IS NULL OR api.end_date >= :today)`, { today })
      .orderBy('api.created_at', 'DESC')
      .getMany();
  }

  async findAll(query: QueryAPIDTO) {
    const {
      page = 1,
      limit = 10,
      search,
      from,
      to,
      sortBy = 'created_at',
      sortOrder = 'DESC',
      is_active,
    } = query;

    const skip = (page - 1) * limit;
    const today = new Date();

    const qb = this.apiRepo
      .createQueryBuilder('api')
      .where('api.deleted_at IS NULL')
      .andWhere('(api.start_date IS NULL OR api.start_date <= :today)', {
        today,
      })
      .andWhere('(api.end_date IS NULL OR api.end_date >= :today)', { today });

    // 🔍 Search (by url, name, or description)
    if (search) {
      qb.andWhere(
        '(api.name ILIKE :search OR api.url ILIKE :search OR api.description ILIKE :search)',
        { search: `%${search}%` },
      );
    }

    // ✅ Filter by is_active
    if (typeof is_active === 'boolean') {
      qb.andWhere('api.is_active = :is_active', { is_active });
    }

    // 📅 Filter by created_at range
    if (from && to) {
      qb.andWhere('api.created_at BETWEEN :from AND :to', { from, to });
    } else if (from) {
      qb.andWhere('api.created_at >= :from', { from });
    } else if (to) {
      qb.andWhere('api.created_at <= :to', { to });
    }

    // 🔽 Sorting
    const validSortColumns = ['name', 'created_at', 'updated_at'];
    const sortColumn = validSortColumns.includes(sortBy)
      ? sortBy
      : 'created_at';
    qb.orderBy(`api.${sortColumn}`, sortOrder);

    // 🧮 Pagination
    const [items, total] = await qb.skip(skip).take(limit).getManyAndCount();

    const lastPage = Math.ceil(total / limit);

    return {
      meta: {
        total,
        page,
        limit,
        lastPage,
        hasNextPage: page < lastPage,
        hasPrevPage: page > 1,
      },
      payload: items,
    };
  }
}
