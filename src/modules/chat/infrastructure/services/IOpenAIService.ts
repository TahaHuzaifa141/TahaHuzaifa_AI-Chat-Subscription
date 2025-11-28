export interface IOpenAIService {
  generateResponse(question: string): Promise<{ answer: string; tokens: number }>;
}
