import { Request, Response } from 'express';
import { randomUUID } from 'crypto';
import { IUserRepository } from '@shared/domain/repositories/IUserRepository';
import { User } from '@shared/domain/entities/User';

export class UserController {
  constructor(private readonly userRepository: IUserRepository) {}

  async getAllUsers(_req: Request, res: Response): Promise<void> {
    const users = await this.userRepository.findAll();
    res.json({
      users: users.map((user: User) => ({
        id: user.id,
        email: user.email,
        createdAt: user.createdAt,
      })),
    });
  }

  async createUser(req: Request, res: Response): Promise<void> {
    const { email } = req.body;

    if (!email || typeof email !== 'string') {
      res.status(400).json({
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Email is required and must be a string',
        },
      });
      return;
    }

    // Check if user already exists
    const existingUser = await this.userRepository.findByEmail(email);
    if (existingUser) {
      res.status(400).json({
        error: {
          code: 'USER_EXISTS',
          message: 'User with this email already exists',
          user: {
            id: existingUser.id,
            email: existingUser.email,
            createdAt: existingUser.createdAt,
          },
        },
      });
      return;
    }

    // Create new user
    const newUser = new User(randomUUID(), email, new Date());
    const savedUser = await this.userRepository.save(newUser);

    res.status(201).json({
      id: savedUser.id,
      email: savedUser.email,
      createdAt: savedUser.createdAt,
    });
  }
}
