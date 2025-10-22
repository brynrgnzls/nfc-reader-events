import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
} from '@nestjs/common';
import { EventsService } from './events.service';
import { CreateEventDTO } from './dto/create-event.dto';
import { UpdateEventDTO } from './dto/update-event.dto';

@Controller('events')
export class EventsController {
  constructor(private readonly eventsService: EventsService) {}

  @Get()
  getEvents() {
    return this.eventsService.findAll();
  }

  @Post()
  createEvent(@Body() body: CreateEventDTO) {
    return this.eventsService.create(body);
  }

  @Get('/:uuid')
  getEvent(@Param('uuid') uuid: string) {
    return this.eventsService.findOne(uuid);
  }

  @Get('/remote')
  getRemoteEvents() {
    return this.eventsService.fetchRemoteEvents();
  }

  @Delete('/:uuid')
  deleteEvent(@Param('uuid') uuid: string) {
    return this.eventsService.removeEvent(uuid);
  }
}
