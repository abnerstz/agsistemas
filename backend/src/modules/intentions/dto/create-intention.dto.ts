import { IsEmail, IsNotEmpty, IsOptional, IsString, Length, Matches } from 'class-validator';

export class CreateIntentionDto {
  @IsNotEmpty({ message: 'Nome completo é obrigatório' })
  @IsString()
  @Length(3, 100, { message: 'Nome deve ter entre 3 e 100 caracteres' })
  fullName: string;

  @IsNotEmpty({ message: 'Email é obrigatório' })
  @IsEmail({}, { message: 'Email inválido' })
  email: string;

  @IsNotEmpty({ message: 'Telefone é obrigatório' })
  @IsString()
  @Matches(/^\d{10,11}$/, {
    message: 'Telefone deve conter 10 ou 11 dígitos (DDD + número)',
  })
  phone: string;

  @IsNotEmpty({ message: 'Área de atuação é obrigatória' })
  @IsString()
  @Length(3, 100, { message: 'Área de atuação deve ter entre 3 e 100 caracteres' })
  businessArea: string;

  @IsOptional()
  @IsString()
  @Length(2, 100)
  companyName?: string;

  @IsOptional()
  @IsString()
  @Length(10, 500, { message: 'Descrição deve ter entre 10 e 500 caracteres' })
  description?: string;
}
