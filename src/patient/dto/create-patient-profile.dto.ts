
import { IsNotEmpty, IsString, IsDateString, IsOptional } from 'class-validator';

export class CreatePatientProfileDto {
  @IsDateString()
  @IsNotEmpty()
  dateOfBirth: string; //

  @IsString()
  @IsNotEmpty()
  gender: string; //

  @IsString()
  @IsNotEmpty()
  bloodGroup: string; //

  @IsString()
  @IsOptional()
  emergencyContact: string; //
}