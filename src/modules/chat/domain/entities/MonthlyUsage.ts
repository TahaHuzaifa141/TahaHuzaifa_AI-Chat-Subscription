export class MonthlyUsage {
  constructor(
    public readonly id: string,
    public readonly userId: string,
    public freeMessagesUsed: number,
    public lastResetDate: Date,
  ) {}

  public incrementFreeUsage(): void {
    this.freeMessagesUsed++;
  }

  public resetUsage(): void {
    this.freeMessagesUsed = 0;
    this.lastResetDate = new Date();
  }

  public hasFreeMessagesAvailable(maxFreeMessages: number): boolean {
    return this.freeMessagesUsed < maxFreeMessages;
  }
}
