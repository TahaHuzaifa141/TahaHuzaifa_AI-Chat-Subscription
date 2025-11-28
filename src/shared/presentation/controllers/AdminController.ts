import { Request, Response } from 'express';
import { ResetMonthlyQuotaUseCase } from '@modules/chat/application/use-cases/ResetMonthlyQuotaUseCase';
import { ProcessRenewalUseCase } from '@modules/subscriptions/application/use-cases/ProcessRenewalUseCase';

export class AdminController {
  constructor(
    private readonly resetMonthlyQuotaUseCase: ResetMonthlyQuotaUseCase,
    private readonly processRenewalUseCase: ProcessRenewalUseCase,
  ) {}

  resetMonthlyQuota = async (_req: Request, res: Response): Promise<void> => {
    const resetCount = await this.resetMonthlyQuotaUseCase.execute();
    res.status(200).json({
      message: 'Monthly quota reset successfully',
      resetCount,
    });
  };

  processRenewals = async (_req: Request, res: Response): Promise<void> => {
    const result = await this.processRenewalUseCase.execute();
    res.status(200).json({
      message: 'Renewal processing completed',
      renewed: result.renewed,
      failed: result.failed,
    });
  };
}
