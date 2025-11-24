import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
    }),
  );

  const config = new DocumentBuilder()
    .setTitle('Points Transaction Service')
    .setDescription(
      'HTTP web service for managing points transactions with support for multiple payers. The service tracks points per payer and enforces rules for spending points (oldest points first, no negative balances).',
    )
    .setVersion('1.0')
    .addTag('points', 'Points transaction operations')
    .build();

  SwaggerModule.setup('api', app, SwaggerModule.createDocument(app, config));

  await app.listen(3000);
  console.log('Points Transaction Service is running on http://localhost:3000');
  console.log('Swagger API documentation is available at http://localhost:3000/api');
}
bootstrap();


