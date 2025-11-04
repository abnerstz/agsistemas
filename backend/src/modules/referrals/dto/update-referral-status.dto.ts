import { IsEnum, IsNumber, IsOptional, IsString, Min } from 'class-validator';
import { ReferralStatus } from '../../../common/enums';

export class UpdateReferralStatusDto {
  @IsEnum(ReferralStatus, { message: 'Status inválido' })
  status: ReferralStatus;

  @IsOptional()
  @IsString()
  notes?: string;

  @IsOptional()
  @IsNumber()
  @Min(0, { message: 'Valor fechado deve ser maior ou igual a 0' })
  closedValue?: number;
}
