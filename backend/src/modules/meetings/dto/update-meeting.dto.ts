import { IsBoolean, IsDateString, IsOptional, IsString, IsUrl, Length } from 'class-validator';

export class UpdateMeetingDto {
  @IsOptional()
  @IsString()
  @Length(3, 200)
  title?: string;

  @IsOptional()
  @IsString()
  @Length(10, 1000)
  description?: string;

  @IsOptional()
  @IsDateString()
  date?: string;

  @IsOptional()
  @IsString()
  @Length(3, 200)
  location?: string;

  @IsOptional()
  @IsBoolean()
  isVirtual?: boolean;

  @IsOptional()
  @IsUrl()
  meetingUrl?: string;
}
