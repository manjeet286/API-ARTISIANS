import { IsEnum, IsInt, IsString } from 'class-validator';
import { SchedulingType,WeekDay } from '../enums';

export class CreateRecurringAvailabilityDto {
  @IsEnum(WeekDay)
  day: WeekDay;

  @IsString()
  startTime: string; // "10:00"

  @IsString()
  endTime: string; // "13:00"

  @IsEnum(SchedulingType)
  schedulingType: SchedulingType;

  @IsInt()
  slotDurationMinutes: number;

  @IsInt()
  capacityPerSlot: number;
}
