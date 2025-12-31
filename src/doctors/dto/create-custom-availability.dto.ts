import { IsDateString, IsEnum, IsInt, IsString } from 'class-validator';
import { SchedulingType } from '../enums';

export class CreateCustomAvailabilityDto {
  @IsDateString()
  date: string; // "2025-09-25"

  @IsString()
  startTime: string;

  @IsString()
  endTime: string;

  @IsEnum(SchedulingType)
  schedulingType: SchedulingType;

  @IsInt()
  slotDurationMinutes: number;

  @IsInt()
  capacityPerSlot: number;
}
