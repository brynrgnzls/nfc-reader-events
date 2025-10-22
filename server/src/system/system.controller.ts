import { Body, Controller, Get, Inject, Patch, Post } from '@nestjs/common';
import { PatchSystemDTO } from './dto/patch-system.dto';
import { SystemService } from './system.service';

@Controller('system')
export class SystemController {
  constructor(
    @Inject(SystemService) private readonly systemService: SystemService,
  ) {}
  @Patch('/')
  patchSystem(@Body() body: PatchSystemDTO) {
    console.log('Patching system with body:', body);
    return this.systemService.upsertSystem(body);
  }

  @Post('/')
  createSystem(@Body() body: PatchSystemDTO) {
    return this.systemService.upsertSystem(body);
  }

  @Get('/')
  getSystem() {
    return this.systemService.getSystemRecord();
  }
}
