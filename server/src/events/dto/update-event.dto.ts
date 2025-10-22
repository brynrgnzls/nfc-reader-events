import { IsOptional, IsString, IsUUID } from 'class-validator';
import { Type } from 'class-transformer';
import { IsDate } from 'class-validator';

export class UpdateEventDTO {
  @IsUUID()
  @IsOptional()
  uuid?: string;

  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsString()
  venue?: string;

  @IsOptional()
  @Type(() => Date)
  @IsDate()
  date_from?: Date;
}
