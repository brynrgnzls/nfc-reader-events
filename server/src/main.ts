import { NestFactory } from '@nestjs/core';
import {
  FastifyAdapter,
  NestFastifyApplication,
} from '@nestjs/platform-fastify';

import { AppModule } from './app.module';
import { Logger, ValidationPipe } from '@nestjs/common';
import fastifyCors from '@fastify/cors';

import fastifyCookie from '@fastify/cookie';

async function bootstrap() {
  const logger = new Logger('Bootstrap');
  const app = await NestFactory.create<NestFastifyApplication>(
    AppModule,
    new FastifyAdapter(),
  );

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true, // remove extra properties not defined in DTO
      transform: true, // auto-transform payloads to DTO instances
    }),
  );

  await app.register(fastifyCors as any, {
    origin: [process.env.CLIENT_URL!, 'http://localhost:3000'], // or regex, or array of allowed origins
    credentials: true, // ✅ allow cookies & Authorization headers
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS', 'PATCH'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    exposedHeaders: ['Authorization'],
  });

  await app.register(fastifyCookie as any, {
    secret: process.env.COOKIE_SECRET,
  });

  await app.listen(
    process.env.SERVER_PORT ?? 3000,
    process.env.SERVER_HOST ?? 'localhost',
  );

  logger.log(
    `🚀 Application listening on http://${process.env.SERVER_HOST}:${process.env.SERVER_PORT}`,
  );
}

void bootstrap();
