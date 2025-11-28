import { IsString, IsNotEmpty, IsUUID, MinLength } from 'class-validator';

export class SendMessageDto {
  @IsUUID()
  @IsNotEmpty()
  userId!: string;

  @IsString()
  @IsNotEmpty()
  @MinLength(1)
  question!: string;
}
