import { IsBoolean, IsNotEmpty, IsOptional, IsString, Length } from 'class-validator';

export class CreateAnnouncementDto {
  @IsNotEmpty({ message: 'Título é obrigatório' })
  @IsString()
  @Length(3, 200, { message: 'Título deve ter entre 3 e 200 caracteres' })
  title: string;

  @IsNotEmpty({ message: 'Conteúdo é obrigatório' })
  @IsString()
  @Length(10, 5000, { message: 'Conteúdo deve ter entre 10 e 5000 caracteres' })
  content: string;

  @IsNotEmpty({ message: 'Nome do autor é obrigatório' })
  @IsString()
  @Length(3, 100)
  authorName: string;

  @IsOptional()
  @IsBoolean()
  isPinned?: boolean;
}
