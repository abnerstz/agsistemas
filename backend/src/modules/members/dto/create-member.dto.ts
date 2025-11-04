import {
  IsEmail,
  IsNotEmpty,
  IsOptional,
  IsString,
  Length,
  Matches,
  IsDateString,
  IsUrl,
} from 'class-validator';

export class CreateMemberDto {
  @IsNotEmpty({ message: 'Token do convite é obrigatório' })
  @IsString()
  invitationToken: string;

  // ========== Dados Pessoais ==========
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

  @IsOptional()
  @IsDateString({}, { message: 'Data de nascimento inválida' })
  birthDate?: string;

  @IsOptional()
  @IsString()
  @Matches(/^\d{11}$/, { message: 'CPF deve conter 11 dígitos' })
  cpf?: string;

  // ========== Dados Profissionais ==========
  @IsNotEmpty({ message: 'Nome da empresa é obrigatório' })
  @IsString()
  @Length(2, 100, { message: 'Nome da empresa deve ter entre 2 e 100 caracteres' })
  companyName: string;

  @IsNotEmpty({ message: 'Área de atuação é obrigatória' })
  @IsString()
  @Length(3, 100, { message: 'Área de atuação deve ter entre 3 e 100 caracteres' })
  businessArea: string;

  @IsNotEmpty({ message: 'Cargo é obrigatório' })
  @IsString()
  @Length(2, 100, { message: 'Cargo deve ter entre 2 e 100 caracteres' })
  jobTitle: string;

  @IsOptional()
  @IsString()
  @Length(10, 500, { message: 'Descrição da empresa deve ter entre 10 e 500 caracteres' })
  companyDescription?: string;

  @IsOptional()
  @IsUrl({}, { message: 'Website inválido' })
  website?: string;

  // ========== Endereço ==========
  @IsOptional()
  @IsString()
  address?: string;

  @IsOptional()
  @IsString()
  @Length(2, 100)
  city?: string;

  @IsOptional()
  @IsString()
  @Length(2, 2, { message: 'Estado deve ter 2 caracteres (ex: SP)' })
  state?: string;

  @IsOptional()
  @IsString()
  @Matches(/^\d{8}$/, { message: 'CEP deve conter 8 dígitos' })
  zipCode?: string;

  // ========== Redes Sociais ==========
  @IsOptional()
  @IsUrl({}, { message: 'LinkedIn URL inválida' })
  linkedin?: string;

  @IsOptional()
  @IsUrl({}, { message: 'Instagram URL inválida' })
  instagram?: string;

  @IsOptional()
  @IsUrl({}, { message: 'Facebook URL inválida' })
  facebook?: string;

  @IsOptional()
  @IsUrl({}, { message: 'URL da foto inválida' })
  photoUrl?: string;
}
