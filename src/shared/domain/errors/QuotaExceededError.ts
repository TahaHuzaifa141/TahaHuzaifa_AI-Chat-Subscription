import { DomainError } from './DomainError';

export class QuotaExceededError extends DomainError {
  constructor(message: string = 'Message quota exceeded. Please purchase a subscription.') {
    super(message, 'QUOTA_EXCEEDED');
  }
}
