import { UnauthorizedException } from '@nestjs/common';
import { JwtModule, JwtService } from '@nestjs/jwt';
import { Test, TestingModule } from '@nestjs/testing';
import { UsersService } from '../users/users.service.js';
import { AuthService } from './auth.service.js';

describe('AuthService', () => {
  let authService: AuthService;
  let jwtService: JwtService;
  let usersService: UsersService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      imports: [
        JwtModule.register({
          secret: 'test-secret',
          signOptions: { expiresIn: '1h' },
        }),
      ],
      providers: [AuthService, UsersService],
    }).compile();

    authService = module.get(AuthService);
    jwtService = module.get(JwtService);
    usersService = module.get(UsersService);

    await usersService.create({
      nome: 'Davi',
      email: 'davi@saeb.com',
      senha: 'senha-segura',
    });
  });

  it('returns a JWT for valid credentials', async () => {
    const result = await authService.login({
      email: 'davi@saeb.com',
      senha: 'senha-segura',
    });

    expect(result.accessToken).toBeTypeOf('string');

    const payload = await jwtService.verifyAsync(result.accessToken);
    expect(payload).toMatchObject({
      sub: 1,
      email: 'davi@saeb.com',
      nome: 'Davi',
    });
  });

  it('rejects invalid credentials', async () => {
    await expect(
      authService.login({
        email: 'davi@saeb.com',
        senha: 'senha-errada',
      }),
    ).rejects.toBeInstanceOf(UnauthorizedException);
  });
});
