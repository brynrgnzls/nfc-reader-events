import { IsOptional, IsString, IsNumber, IsDateString } from 'class-validator';

export class PatchSystemDTO {
  @IsOptional()
  @IsString()
  login_api?: string;

  @IsOptional()
  @IsString()
  events_list_api?: string;
}
