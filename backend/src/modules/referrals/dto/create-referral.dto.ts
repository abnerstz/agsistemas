import { IsNotEmpty, IsNumber, IsOptional, IsString, IsUUID, Length, Min } from 'class-validator';

export class CreateReferralDto {
  @IsNotEmpty({ message: 'ID do membro que indica é obrigatório' })
  @IsUUID('4', { message: 'ID do membro deve ser um UUID válido' })
  fromMemberId: string;

  @IsNotEmpty({ message: 'ID do membro que recebe a indicação é obrigatório' })
  @IsUUID('4', { message: 'ID do membro deve ser um UUID válido' })
  toMemberId: string;

  @IsNotEmpty({ message: 'Nome do cliente é obrigatório' })
  @IsString()
  @Length(3, 100, { message: 'Nome do cliente deve ter entre 3 e 100 caracteres' })
  clientName: string;

  @IsOptional()
  @IsString()
  @Length(5, 100)
  clientContact?: string;

  @IsNotEmpty({ message: 'Descrição do negócio é obrigatória' })
  @IsString()
  @Length(10, 500, { message: 'Descrição deve ter entre 10 e 500 caracteres' })
  businessDescription: string;

  @IsOptional()
  @IsNumber()
  @Min(0, { message: 'Valor estimado deve ser maior ou igual a 0' })
  estimatedValue?: number;
}
