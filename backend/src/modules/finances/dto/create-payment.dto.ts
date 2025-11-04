import {
  IsEnum,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  IsUUID,
  IsDateString,
  Min,
} from 'class-validator';
import { PaymentStatus } from '../../../common/enums';

export class CreatePaymentDto {
  @IsNotEmpty({ message: 'ID da assinatura é obrigatório' })
  @IsUUID('4', { message: 'ID da assinatura inválido' })
  subscriptionId: string;

  @IsNotEmpty({ message: 'Valor é obrigatório' })
  @IsNumber()
  @Min(0, { message: 'Valor deve ser maior ou igual a 0' })
  amount: number;

  @IsOptional()
  @IsDateString({}, { message: 'Data de pagamento inválida' })
  paidAt?: string;

  @IsOptional()
  @IsEnum(PaymentStatus, { message: 'Status inválido' })
  status?: PaymentStatus;

  @IsOptional()
  @IsString()
  paymentMethod?: string;

  @IsOptional()
  @IsString()
  transactionId?: string;
}
