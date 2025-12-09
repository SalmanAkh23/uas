import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { TasksModule } from './tasks/tasks.module';

// Import module Tasks

@Module({
  imports: [TasksModule],      // <── daftar di sini
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
