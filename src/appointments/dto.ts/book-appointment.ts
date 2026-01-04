
import { IsDateString, IsNotEmpty, IsString, IsUUID } from 'class-validator';

export class BookAppointmentDto {
  @IsUUID()
  @IsNotEmpty()
  doctorProfileId: string;

  @IsDateString()
  date: string; // "2026-01-05"

  @IsString()
  @IsNotEmpty()
  startTime: string; // "10:15"
}