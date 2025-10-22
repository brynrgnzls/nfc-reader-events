import { Module } from '@nestjs/common';
import { SystemService } from './system.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { System } from './system.entity';
import { SystemController } from './system.controller';

@Module({
  imports: [TypeOrmModule.forFeature([System])],
  providers: [SystemService],
  controllers: [SystemController],
  exports: [SystemService],
})
export class SystemModule {}
