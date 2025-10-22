import { Module, Post } from '@nestjs/common';
import { ApiService } from './api.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { API } from './entities/api.entity';
import { ApiController } from './api.controller';

@Module({
  imports: [TypeOrmModule.forFeature([API])],
  providers: [ApiService],
  controllers: [ApiController],
  exports: [ApiService],
})
export class ApiModule {}
