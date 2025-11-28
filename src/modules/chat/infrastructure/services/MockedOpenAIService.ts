import { config } from '@config/app.config';
import { IOpenAIService } from './IOpenAIService';

export class MockedOpenAIService implements IOpenAIService {
  private readonly minDelay: number;
  private readonly maxDelay: number;

  constructor() {
    this.minDelay = config.openai.minDelayMs;
    this.maxDelay = config.openai.maxDelayMs;
  }

  async generateResponse(question: string): Promise<{ answer: string; tokens: number }> {
    // Simulate API delay
    await this.simulateDelay();

    // Generate mocked response
    const answer = this.generateMockedAnswer(question);
    const tokens = this.calculateTokens(question, answer);

    return { answer, tokens };
  }

  private async simulateDelay(): Promise<void> {
    const delay = Math.floor(Math.random() * (this.maxDelay - this.minDelay + 1)) + this.minDelay;
    return new Promise((resolve) => setTimeout(resolve, delay));
  }

  private generateMockedAnswer(question: string): string {
    const responses = [
      `Thank you for your question: "${question}". This is a mocked AI response simulating OpenAI's behavior.`,
      `Interesting question! Here's a simulated AI response to: "${question}". In a real implementation, this would be powered by OpenAI's GPT model.`,
      `I understand you're asking about: "${question}". This is a test response from our mocked AI service.`,
      `Great question! While this is a simulated response, a real AI would provide detailed insights about: "${question}".`,
      `Let me help you with that. Your question "${question}" would normally be processed by OpenAI's API, but this is a mocked response for testing.`,
    ];

    return responses[Math.floor(Math.random() * responses.length)];
  }

  private calculateTokens(question: string, answer: string): number {
    // Simple token estimation: roughly 1 token per 4 characters
    const totalChars = question.length + answer.length;
    return Math.ceil(totalChars / 4);
  }
}
