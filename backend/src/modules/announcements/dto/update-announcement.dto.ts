import { IsBoolean, IsOptional, IsString, Length } from 'class-validator';

export class UpdateAnnouncementDto {
  @IsOptional()
  @IsString()
  @Length(3, 200)
  title?: string;

  @IsOptional()
  @IsString()
  @Length(10, 5000)
  content?: string;

  @IsOptional()
  @IsString()
  @Length(3, 100)
  authorName?: string;

  @IsOptional()
  @IsBoolean()
  isPinned?: boolean;
}
