import { DomainError } from './DomainError';

export class PaymentFailedError extends DomainError {
  constructor(message: string = 'Payment processing failed') {
    super(message, 'PAYMENT_FAILED');
  }
}
