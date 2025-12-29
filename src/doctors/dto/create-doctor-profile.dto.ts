
import { IsNotEmpty, IsString, IsNumber, IsOptional, IsArray ,ArrayMinSize } from 'class-validator';

export class CreateDoctorProfileDto {
 @IsArray()
  @ArrayMinSize(1)
  @IsString({ each: true }) // Validates each item in the array as a string
  specializations: string[]

  @IsNumber()
  @IsNotEmpty()
  experienceYears: number; //

  @IsString()
  @IsOptional()
  bio: string;

  @IsArray()
  @IsOptional()
  consultationHours: string[]; // e.g., ["09:00-12:00", "14:00-17:00"]
}