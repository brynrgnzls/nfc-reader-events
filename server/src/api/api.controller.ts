import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Put,
  Query,
  Req,
  UnauthorizedException,
  UseGuards,
} from '@nestjs/common';
import { ApiService } from './api.service';
import { UpdateAPIDTO } from './dto/update-api.dto';
import { API } from './entities/api.entity';
import { QueryAPIDTO } from './dto/query-api.dto';
import { CreateAPIDTO } from './dto/crate-api.dto';

@Controller('apis')
export class ApiController {
  constructor(private readonly apiService: ApiService) {}
  @Get()
  getAPIs(@Query() query: QueryAPIDTO) {
    return this.apiService.findAll(query);
  }

  @Post()
  createAPI(@Body() body: CreateAPIDTO) {
    return this.apiService.create(body);
  }

  @Delete('/:id')
  deleteAPI(@Param('id') id: API['id']) {
    return this.apiService.delete(id);
  }

  @Patch('/:id')
  updateAPI(@Param('id') id: API['id'], @Body() body: UpdateAPIDTO) {
    return this.apiService.update(Number(id), body as any);
  }
}
