import { IsNotEmpty, IsNumber, IsOptional, IsUUID, Min } from 'class-validator';

export class CreateInvitationDto {
  @IsNotEmpty({ message: 'ID da intenção é obrigatório' })
  @IsUUID('4', { message: 'ID da intenção deve ser um UUID válido' })
  intentionId: string;

  @IsOptional()
  @IsNumber()
  @Min(1, { message: 'Dias de expiração deve ser no mínimo 1' })
  expiresInDays?: number = 7; // Default: 7 dias
}
