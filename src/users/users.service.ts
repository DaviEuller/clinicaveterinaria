import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { randomBytes, scrypt as scryptCallback, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';
import { Repository } from 'typeorm';
import { CreateUserDto } from './dto/create-user.dto.js';
import { UpdateUserDto } from './dto/update-user.dto.js';
import { PublicUser, User } from './entities/user.entity.js';

const scrypt = promisify(scryptCallback);

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private readonly usersRepository: Repository<User>,
  ) {}

  async create(createUserDto: CreateUserDto): Promise<PublicUser> {
    const nome = createUserDto.nome?.trim();
    const email = typeof createUserDto.email === 'string'
      ? createUserDto.email.trim().toLowerCase()
      : '';

    if (!nome) throw new ConflictException('Nome é obrigatório');
    if (!email) throw new ConflictException('Email é obrigatório');
    if (!createUserDto.senha) throw new ConflictException('Senha é obrigatória');

    const existing = await this.usersRepository.findOne({ where: { email } });
    if (existing) throw new ConflictException('Email já está em uso');

    const user = this.usersRepository.create({
      nome,
      email,
      senha: await this.hashPassword(createUserDto.senha),
    });

    return this.toPublicUser(await this.usersRepository.save(user));
  }

  async findAll(): Promise<PublicUser[]> {
    const users = await this.usersRepository.find();
    return users.map((user) => this.toPublicUser(user));
  }

  async findOne(id: number): Promise<PublicUser> {
    return this.toPublicUser(await this.getUserOrThrow(id));
  }

  async findByEmail(email: string): Promise<User | null> {
    return this.usersRepository.findOne({
      where: { email: email.trim().toLowerCase() },
    });
  }

  async validatePassword(email: string, senha: string): Promise<PublicUser | null> {
    const user = await this.findByEmail(email);
    if (!user) return null;

    const valid = user.senha.includes(':')
      ? await this.verifyPassword(senha, user.senha)
      : senha === user.senha;

    if (!valid) return null;

    if (!user.senha.includes(':')) {
      user.senha = await this.hashPassword(senha);
      await this.usersRepository.save(user);
    }

    return this.toPublicUser(user);
  }

  async update(id: number, updateUserDto: UpdateUserDto): Promise<PublicUser> {
    const user = await this.getUserOrThrow(id);

    if (updateUserDto.nome !== undefined) {
      if (!updateUserDto.nome.trim()) throw new ConflictException('Nome não pode ser vazio');
      user.nome = updateUserDto.nome.trim();
    }

    if (updateUserDto.email !== undefined) {
      const email = updateUserDto.email.trim().toLowerCase();
      if (!email) throw new ConflictException('Email não pode ser vazio');
      const existing = await this.usersRepository.findOne({ where: { email } });
      if (existing && existing.id !== id) throw new ConflictException('Email já está em uso');
      user.email = email;
    }

    if (updateUserDto.senha !== undefined) {
      if (!updateUserDto.senha) throw new ConflictException('Senha não pode ser vazia');
      user.senha = await this.hashPassword(updateUserDto.senha);
    }

    return this.toPublicUser(await this.usersRepository.save(user));
  }

  async remove(id: number): Promise<void> {
    const user = await this.getUserOrThrow(id);
    await this.usersRepository.remove(user);
  }

  private async getUserOrThrow(id: number): Promise<User> {
    const user = await this.usersRepository.findOne({ where: { id } });
    if (!user) throw new NotFoundException(`Usuário #${id} não encontrado`);
    return user;
  }

  private async hashPassword(password: string): Promise<string> {
    const salt = randomBytes(16);
    const hash = await scrypt(password, salt, 64) as Buffer;
    return `${salt.toString('hex')}:${hash.toString('hex')}`;
  }

  private async verifyPassword(password: string, storedHash: string): Promise<boolean> {
    const [saltHex, hashHex] = storedHash.split(':');
    if (!saltHex || !hashHex) return false;

    const actualHash = await scrypt(password, Buffer.from(saltHex, 'hex'), 64) as Buffer;
    const expectedHash = Buffer.from(hashHex, 'hex');
    return actualHash.length === expectedHash.length && timingSafeEqual(actualHash, expectedHash);
  }

  private toPublicUser(user: User): PublicUser {
    const { senha: _senha, ...publicUser } = user;
    return publicUser;
  }
}
