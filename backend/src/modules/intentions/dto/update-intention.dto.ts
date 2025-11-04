import { IsEnum, IsOptional, IsString } from 'class-validator';
import { IntentionStatus } from '../../../common/enums';

export class UpdateIntentionDto {
  @IsEnum(IntentionStatus, { message: 'Status inválido' })
  status: IntentionStatus;

  @IsOptional()
  @IsString()
  reviewedBy?: string;
}
