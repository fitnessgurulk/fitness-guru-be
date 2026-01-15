import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import * as dotenv from 'dotenv';
import { setupSwagger } from '../lib/swagger.config';

dotenv.config();

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.enableCors({
    origin: [
      'http://localhost:3000',
      'https://fitnessgurulk.com',
      'https://www.fitnessgurulk.com',
    ],
    credentials: true,
  });

  setupSwagger(app);

  await app.listen(process.env.PORT || 4000);
}

bootstrap();
