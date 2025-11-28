import { IUsageRepository } from '@modules/chat/domain/repositories/IUsageRepository';

export class ResetMonthlyQuotaUseCase {
  constructor(private readonly usageRepository: IUsageRepository) {}

  async execute(): Promise<number> {
    const resetCount = await this.usageRepository.resetAllUsages();
    return resetCount;
  }
}
