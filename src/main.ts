import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
 
async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  // Enable CORS for frontend access
  app.enableCors();
  // Use global validation pipe for DTO validation
  const { ValidationPipe } = await import('@nestjs/common');
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }));

  await app.listen(5002); // ubah dari 3000 menjadi 5002
}
bootstrap();
 