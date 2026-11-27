import { Body, Controller, Delete, Get, HttpCode, HttpStatus, Param, ParseIntPipe, Patch, Post } from '@nestjs/common';
import { TutoresService } from './tutores.service.js';
import { CreateTutoreDto } from './dto/create-tutore.dto.js';
import { UpdateTutoreDto } from './dto/update-tutore.dto.js';

@Controller('tutores')
export class TutoresController {
  constructor(private readonly tutoresService: TutoresService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  create(@Body() dto: CreateTutoreDto) {
    return this.tutoresService.create(dto);
  }

  @Get()
  findAll() {
    return this.tutoresService.findAll();
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.tutoresService.findOne(id);
  }

  @Patch(':id')
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateTutoreDto) {
    return this.tutoresService.update(id, dto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.tutoresService.remove(id);
  }
}
