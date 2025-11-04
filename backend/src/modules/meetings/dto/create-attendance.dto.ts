import { IsBoolean, IsNotEmpty, IsOptional, IsString, IsUUID } from 'class-validator';

export class CreateAttendanceDto {
  @IsNotEmpty({ message: 'ID da reunião é obrigatório' })
  @IsUUID('4', { message: 'ID da reunião inválido' })
  meetingId: string;

  @IsNotEmpty({ message: 'ID do membro é obrigatório' })
  @IsUUID('4', { message: 'ID do membro inválido' })
  memberId: string;

  @IsOptional()
  @IsBoolean()
  isPresent?: boolean;

  @IsOptional()
  @IsBoolean()
  isSubstitute?: boolean;

  @IsOptional()
  @IsString()
  notes?: string;
}
