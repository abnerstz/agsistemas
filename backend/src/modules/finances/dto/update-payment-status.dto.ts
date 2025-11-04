import { IsDateString, IsEnum, IsOptional, IsString } from 'class-validator';
import { PaymentStatus } from '../../../common/enums';

export class UpdatePaymentStatusDto {
  @IsEnum(PaymentStatus, { message: 'Status inválido' })
  status: PaymentStatus;

  @IsOptional()
  @IsDateString()
  paidAt?: string;

  @IsOptional()
  @IsString()
  transactionId?: string;
}
