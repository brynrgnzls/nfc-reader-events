import {
  IsOptional,
  IsString,
  IsUUID,
  IsBoolean,
  IsInt,
  IsDate,
  IsNotEmpty,
} from 'class-validator';
import { Type } from 'class-transformer';

export class CreateEventDTO {
  @IsUUID()
  @IsNotEmpty()
  uuid: string;

  @IsString()
  @IsNotEmpty()
  name: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsBoolean()
  @IsOptional()
  with_pre_registration?: boolean;

  @IsInt()
  @IsOptional()
  max_participants?: number;

  @IsBoolean()
  @IsOptional()
  is_public?: boolean;

  @IsString()
  @IsOptional()
  venue?: string;

  @Type(() => Date)
  @IsDate()
  @IsOptional()
  date_from?: Date;

  @Type(() => Date)
  @IsDate()
  @IsOptional()
  date_to?: Date;

  @Type(() => Date)
  @IsDate()
  @IsOptional()
  pre_registration_start?: Date;

  @Type(() => Date)
  @IsDate()
  @IsOptional()
  pre_registration_end?: Date;

  @Type(() => Date)
  @IsDate()
  @IsOptional()
  scanning_start?: Date;

  @Type(() => Date)
  @IsDate()
  @IsOptional()
  scanning_end?: Date;

  @IsInt()
  @IsOptional()
  created_by?: number;

  @IsBoolean()
  @IsOptional()
  is_active?: boolean;

  @IsBoolean()
  @IsOptional()
  is_registration_active?: boolean;

  @IsBoolean()
  @IsOptional()
  is_scanning_active?: boolean;

  @IsString()
  @IsOptional()
  scanning_status?: string;

  @IsString()
  @IsOptional()
  date_from_formal?: string;

  @IsString()
  @IsOptional()
  date_to_formal?: string;

  @IsString()
  @IsOptional()
  pre_registration_start_formal?: string;

  @IsString()
  @IsOptional()
  pre_registration_end_formal?: string;

  @IsString()
  @IsOptional()
  scanning_start_formal?: string;

  @IsString()
  @IsOptional()
  scanning_end_formal?: string;
}
