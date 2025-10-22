import { PartialType } from '@nestjs/mapped-types';
import { CreateNfcDto } from './create-nfc.dto';

export class UpdateNfcDto extends PartialType(CreateNfcDto) {
  id: number;
}
