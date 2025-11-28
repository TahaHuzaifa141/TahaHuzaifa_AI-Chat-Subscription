import { Request, Response } from 'express';
import { validate } from 'class-validator';
import { plainToClass } from 'class-transformer';
import { SendMessageUseCase } from '@modules/chat/application/use-cases/SendMessageUseCase';
import { SendMessageDto } from '@modules/chat/application/dtos/SendMessageDto';

export class ChatController {
  constructor(private readonly sendMessageUseCase: SendMessageUseCase) {}

  sendMessage = async (req: Request, res: Response): Promise<void> => {
    const dto = plainToClass(SendMessageDto, req.body);
    const errors = await validate(dto);

    if (errors.length > 0) {
      res.status(400).json({
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Invalid request data',
          details: errors.map((err) => ({
            property: err.property,
            constraints: err.constraints,
          })),
        },
      });
      return;
    }

    const result = await this.sendMessageUseCase.execute(dto.userId, dto.question);
    res.status(200).json(result);
  };
}
