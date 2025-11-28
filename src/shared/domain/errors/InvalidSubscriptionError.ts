import { DomainError } from './DomainError';

export class InvalidSubscriptionError extends DomainError {
  constructor(message: string = 'Invalid or inactive subscription') {
    super(message, 'INVALID_SUBSCRIPTION');
  }
}
