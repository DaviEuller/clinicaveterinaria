import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreatePetDto } from './dto/create-pet.dto.js';
import { UpdatePetDto } from './dto/update-pet.dto.js';
import { Pet } from './entities/pet.entity.js';

@Injectable()
export class PetsService {
  constructor(
    @InjectRepository(Pet)
    private readonly petsRepository: Repository<Pet>,
  ) {}

  create(dto: CreatePetDto) {
    return this.petsRepository.save(this.petsRepository.create(dto));
  }

  findAll() {
    return this.petsRepository.find({ relations: { tutor: true } });
  }

  async findOne(id: number) {
    const pet = await this.petsRepository.findOne({
      where: { id },
      relations: { tutor: true },
    });
    if (!pet) throw new NotFoundException(`Pet #${id} não encontrado`);
    return pet;
  }

  async update(id: number, dto: UpdatePetDto) {
    const pet = await this.petsRepository.findOne({ where: { id } });
    if (!pet) throw new NotFoundException(`Pet #${id} não encontrado`);
    return this.petsRepository.save(this.petsRepository.merge(pet, dto));
  }

  async remove(id: number) {
    const pet = await this.petsRepository.findOne({ where: { id } });
    if (!pet) throw new NotFoundException(`Pet #${id} não encontrado`);
    await this.petsRepository.remove(pet);
  }
}
