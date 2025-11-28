import { Request, Response } from 'express';
import { validate } from 'class-validator';
import { plainToClass } from 'class-transformer';
import { CreateSubscriptionUseCase } from '@modules/subscriptions/application/use-cases/CreateSubscriptionUseCase';
import { CancelSubscriptionUseCase } from '@modules/subscriptions/application/use-cases/CancelSubscriptionUseCase';
import { GetSubscriptionsUseCase } from '@modules/subscriptions/application/use-cases/GetSubscriptionsUseCase';
import { CreateSubscriptionDto } from '@modules/subscriptions/application/dtos/CreateSubscriptionDto';

export class SubscriptionController {
  constructor(
    private readonly createSubscriptionUseCase: CreateSubscriptionUseCase,
    private readonly cancelSubscriptionUseCase: CancelSubscriptionUseCase,
    private readonly getSubscriptionsUseCase: GetSubscriptionsUseCase,
  ) {}

  create = async (req: Request, res: Response): Promise<void> => {
    const dto = plainToClass(CreateSubscriptionDto, req.body);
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

    const result = await this.createSubscriptionUseCase.execute(
      dto.userId,
      dto.tier,
      dto.price,
      dto.billingCycle,
      dto.autoRenew,
    );
    res.status(201).json(result);
  };

  getAll = async (req: Request, res: Response): Promise<void> => {
    const { userId } = req.query;

    if (!userId || typeof userId !== 'string') {
      res.status(400).json({
        error: {
          code: 'VALIDATION_ERROR',
          message: 'userId query parameter is required',
        },
      });
      return;
    }

    const result = await this.getSubscriptionsUseCase.execute(userId);
    res.status(200).json(result);
  };

  cancel = async (req: Request, res: Response): Promise<void> => {
    const { id } = req.params;

    await this.cancelSubscriptionUseCase.execute(id);
    res.status(200).json({ message: 'Subscription cancelled successfully' });
  };
}
