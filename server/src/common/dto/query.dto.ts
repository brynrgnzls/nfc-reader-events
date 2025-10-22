import { Expose } from 'class-transformer';

export class QueryDTO {
  @Expose()
  meta: {
    total: number;
    page: number;
    limit: number;
    lastPage: number;
    hasNextPage: boolean;
    hasPrevPage: boolean;
  };
}
