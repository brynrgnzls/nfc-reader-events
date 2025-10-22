import { Expose } from 'class-transformer';

export class APIResonseDTO {
  @Expose()
  id: number;

  @Expose()
  url: string;

  @Expose()
  name: string;

  @Expose()
  description?: string;

  @Expose()
  method: 'POST' | 'GET' | 'PUT' | 'DELETE' | 'PATCH';

  @Expose()
  active: boolean;

  @Expose()
  crated_at: Date;

  @Expose()
  updated_at: Date;
}
