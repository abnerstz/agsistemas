import {
  IsBoolean,
  IsDateString,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUrl,
  Length,
} from 'class-validator';

export class CreateMeetingDto {
  @IsNotEmpty({ message: 'Título é obrigatório' })
  @IsString()
  @Length(3, 200, { message: 'Título deve ter entre 3 e 200 caracteres' })
  title: string;

  @IsOptional()
  @IsString()
  @Length(10, 1000, { message: 'Descrição deve ter entre 10 e 1000 caracteres' })
  description?: string;

  @IsNotEmpty({ message: 'Data da reunião é obrigatória' })
  @IsDateString({}, { message: 'Data inválida' })
  date: string;

  @IsOptional()
  @IsString()
  @Length(3, 200)
  location?: string;

  @IsOptional()
  @IsBoolean()
  isVirtual?: boolean;

  @IsOptional()
  @IsUrl({}, { message: 'URL de reunião inválida' })
  meetingUrl?: string;
}
