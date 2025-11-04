import {
  IsDateString,
  IsNotEmpty,
  IsNumber,
  IsString,
  IsUUID,
  Matches,
  Min,
} from 'class-validator';

export class CreateSubscriptionDto {
  @IsNotEmpty({ message: 'ID do membro é obrigatório' })
  @IsUUID('4', { message: 'ID do membro inválido' })
  memberId: string;

  @IsNotEmpty({ message: 'Mês/Ano é obrigatório' })
  @IsString()
  @Matches(/^\d{4}-\d{2}$/, { message: 'Formato deve ser YYYY-MM (ex: 2024-01)' })
  monthYear: string;

  @IsNotEmpty({ message: 'Valor é obrigatório' })
  @IsNumber()
  @Min(0, { message: 'Valor deve ser maior ou igual a 0' })
  amount: number;

  @IsNotEmpty({ message: 'Data de vencimento é obrigatória' })
  @IsDateString({}, { message: 'Data de vencimento inválida' })
  dueDate: string;
}
