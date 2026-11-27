import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { createCipheriv, createDecipheriv, createHash, randomBytes } from 'node:crypto';
import { Repository } from 'typeorm';
import { CreateTutoreDto } from './dto/create-tutore.dto.js';
import { UpdateTutoreDto } from './dto/update-tutore.dto.js';
import { Tutore } from './entities/tutore.entity.js';

@Injectable()
export class TutoresService {
  constructor(
    @InjectRepository(Tutore)
    private readonly tutoresRepository: Repository<Tutore>,
  ) {}

  async create(dto: CreateTutoreDto) {
    const nome = dto.nome?.trim();
    const cpf = this.normalizeCpf(dto.cpf);

    if (!nome) throw new BadRequestException('Nome é obrigatório');
    if (!cpf) throw new BadRequestException('CPF é obrigatório');

    const tutor = this.tutoresRepository.create({
      nome,
      cpf: this.encryptCpf(cpf),
    });

    return this.toPublicTutor(await this.tutoresRepository.save(tutor));
  }

  async findAll() {
    const tutores = await this.tutoresRepository.find({ relations: { pets: true } });
    return tutores.map((tutor) => this.toPublicTutor(tutor));
  }

  async findOne(id: number) {
    const tutor = await this.tutoresRepository.findOne({
      where: { id },
      relations: { pets: true },
    });
    if (!tutor) throw new NotFoundException(`Tutor #${id} não encontrado`);
    return this.toPublicTutor(tutor);
  }

  async update(id: number, dto: UpdateTutoreDto) {
    const tutor = await this.tutoresRepository.findOne({ where: { id } });
    if (!tutor) throw new NotFoundException(`Tutor #${id} não encontrado`);

    if (dto.nome !== undefined) {
      if (!dto.nome.trim()) throw new BadRequestException('Nome não pode ser vazio');
      tutor.nome = dto.nome.trim();
    }

    if (dto.cpf !== undefined) {
      const cpf = this.normalizeCpf(dto.cpf);
      if (!cpf) throw new BadRequestException('CPF é inválido');
      tutor.cpf = this.encryptCpf(cpf);
    }

    return this.toPublicTutor(await this.tutoresRepository.save(tutor));
  }

  async remove(id: number) {
    const tutor = await this.tutoresRepository.findOne({ where: { id } });
    if (!tutor) throw new NotFoundException(`Tutor #${id} não encontrado`);
    await this.tutoresRepository.remove(tutor);
  }

  private normalizeCpf(value: string): string | null {
    const cpf = value?.replace(/\D/g, '') ?? '';
    if (!/^[0-9]{11}$/.test(cpf)) return null;
    return cpf;
  }

  private getKey(): Buffer {
    const secret = process.env.CPF_ENCRYPTION_KEY;
    if (!secret) throw new Error('CPF_ENCRYPTION_KEY não configurada');
    return createHash('sha256').update(secret).digest();
  }

  private encryptCpf(cpf: string): string {
    const iv = randomBytes(12);
    const cipher = createCipheriv('aes-256-gcm', this.getKey(), iv);
    const encrypted = Buffer.concat([cipher.update(cpf, 'utf8'), cipher.final()]);
    const authTag = cipher.getAuthTag();
    return `enc:${iv.toString('base64')}:${authTag.toString('base64')}:${encrypted.toString('base64')}`;
  }

  private decryptCpf(value: string): string {
    if (!value.startsWith('enc:')) return value;

    const [, ivBase64, authTagBase64, encryptedBase64] = value.split(':');
    const decipher = createDecipheriv(
      'aes-256-gcm',
      this.getKey(),
      Buffer.from(ivBase64, 'base64'),
    );
    decipher.setAuthTag(Buffer.from(authTagBase64, 'base64'));

    return Buffer.concat([
      decipher.update(Buffer.from(encryptedBase64, 'base64')),
      decipher.final(),
    ]).toString('utf8');
  }

  private toPublicTutor(tutor: Tutore) {
    const cpf = this.decryptCpf(tutor.cpf);
    return {
      id: tutor.id,
      nome: tutor.nome,
      cpf,
      pets: tutor.pets,
    };
  }
}
