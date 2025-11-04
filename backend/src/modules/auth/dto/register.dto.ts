import { IsEmail, IsNotEmpty, IsString, MinLength, Length } from 'class-validator';

export class RegisterDto {
  @IsNotEmpty({ message: 'Nome completo é obrigatório' })
  @IsString()
  @Length(3, 100)
  fullName: string;

  @IsNotEmpty({ message: 'Email é obrigatório' })
  @IsEmail({}, { message: 'Email inválido' })
  email: string;

  @IsNotEmpty({ message: 'Senha é obrigatória' })
  @IsString()
  @MinLength(6, { message: 'Senha deve ter no mínimo 6 caracteres' })
  password: string;
}
