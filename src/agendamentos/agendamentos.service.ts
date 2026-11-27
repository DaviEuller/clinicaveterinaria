import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateAgendamentoDto } from './dto/create-agendamento.dto.js';
import { UpdateAgendamentoDto } from './dto/update-agendamento.dto.js';
import { Agendamento } from './entities/agendamento.entity.js';

@Injectable()
export class AgendamentosService {
  constructor(
    @InjectRepository(Agendamento)
    private readonly agendamentosRepository: Repository<Agendamento>,
  ) {}

  create(dto: CreateAgendamentoDto) {
    const agendamento = this.agendamentosRepository.create({
      tutorId: dto.tutorId,
      petId: dto.petId,
      dataAgendamento: new Date(dto.dataAgendamento),
    });
    return this.agendamentosRepository.save(agendamento);
  }

  findAll() {
    return this.agendamentosRepository.find({
      relations: { tutor: true, pet: true },
      order: { dataAgendamento: 'ASC' },
    });
  }

  async findOne(id: number) {
    const agendamento = await this.agendamentosRepository.findOne({
      where: { id },
      relations: { tutor: true, pet: true },
    });
    if (!agendamento) throw new NotFoundException(`Agendamento #${id} não encontrado`);
    return agendamento;
  }

  async update(id: number, dto: UpdateAgendamentoDto) {
    const agendamento = await this.agendamentosRepository.findOne({ where: { id } });
    if (!agendamento) throw new NotFoundException(`Agendamento #${id} não encontrado`);

    if (dto.dataAgendamento !== undefined) {
      agendamento.dataAgendamento = new Date(dto.dataAgendamento);
    }
    if (dto.tutorId !== undefined) agendamento.tutorId = dto.tutorId;
    if (dto.petId !== undefined) agendamento.petId = dto.petId;

    return this.agendamentosRepository.save(agendamento);
  }

  async remove(id: number) {
    const agendamento = await this.agendamentosRepository.findOne({ where: { id } });
    if (!agendamento) throw new NotFoundException(`Agendamento #${id} não encontrado`);
    await this.agendamentosRepository.remove(agendamento);
  }
}
