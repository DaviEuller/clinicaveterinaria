import { ConflictException, NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { UsersService } from './users.service.js';

describe('UsersService', () => {
  let service: UsersService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [UsersService],
    }).compile();

    service = module.get<UsersService>(UsersService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('creates a user without exposing the password hash', async () => {
    const user = await service.create({
      nome: 'Davi',
      email: 'Davi@Saeb.com',
      senha: 'senha-segura',
    });

    expect(user).toEqual({ id: 1, nome: 'Davi', email: 'davi@saeb.com' });
    expect(user).not.toHaveProperty('senhaHash');
  });

  it('rejects a duplicate email', async () => {
    await service.create({
      nome: 'Davi',
      email: 'davi@saeb.com',
      senha: 'senha-segura',
    });

    await expect(
      service.create({
        nome: 'Outro',
        email: 'DAVI@SAEB.COM',
        senha: 'outra-senha',
      }),
    ).rejects.toBeInstanceOf(ConflictException);
  });

  it('validates and rejects passwords', async () => {
    await service.create({
      nome: 'Davi',
      email: 'davi@saeb.com',
      senha: 'senha-segura',
    });

    await expect(
      service.validatePassword('davi@saeb.com', 'senha-segura'),
    ).resolves.toEqual({ id: 1, nome: 'Davi', email: 'davi@saeb.com' });

    await expect(
      service.validatePassword('davi@saeb.com', 'senha-errada'),
    ).resolves.toBeNull();
  });

  it('updates and removes a user', async () => {
    await service.create({
      nome: 'Davi',
      email: 'davi@saeb.com',
      senha: 'senha-segura',
    });

    await expect(
      service.update(1, { nome: 'Davi Euller' }),
    ).resolves.toEqual({ id: 1, nome: 'Davi Euller', email: 'davi@saeb.com' });

    service.remove(1);
    expect(() => service.findOne(1)).toThrow(NotFoundException);
  });
});
