import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Tutore } from './entities/tutore.entity.js';
import { TutoresService } from './tutores.service.js';
import { TutoresController } from './tutores.controller.js';

@Module({
  imports: [TypeOrmModule.forFeature([Tutore])],
  controllers: [TutoresController],
  providers: [TutoresService],
  exports: [TutoresService],
})
export class TutoresModule {}
