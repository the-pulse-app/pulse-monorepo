import { config } from 'dotenv';
import { NestFactory } from '@nestjs/core';
import { HttpAdapterHost } from '@nestjs/core';
import { AppModule } from './app.module';
import cookieParser from 'cookie-parser';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { Logger } from 'nestjs-pino';
import { HttpLoggingExceptionFilter } from '@/common/filters/http-logging-exception.filter';
// import { ValidationPipe } from '@nestjs/common';

config();

async function bootstrap() {
  const app = await NestFactory.create(AppModule, { bufferLogs: true });
  // Use Pino logger
  app.useLogger(app.get(Logger));
  app.useGlobalFilters(
    new HttpLoggingExceptionFilter(app.get(HttpAdapterHost), app.get(Logger)),
  );

  app.enableCors();
  app.use(cookieParser());

  // app.useGlobalPipes(
  //   new ValidationPipe({
  //     whitelist: true,
  //     transform: true,
  //     forbidNonWhitelisted: true,
  //     transformOptions: { enableImplicitConversion: true }, // opcional pero recomendado
  //   }),
  // );

  const swaggerConfig = new DocumentBuilder()
    .setTitle('Pulse API')
    .setVersion('1.0.0')
    .build();
  const document = SwaggerModule.createDocument(app, swaggerConfig);
  SwaggerModule.setup('api', app, document); // UI at /api, JSON at /api-json

  await app.listen(process.env.PORT ?? 3000);
}

// eslint-disable-next-line @typescript-eslint/no-floating-promises
bootstrap();
