import { IsEnum, IsInt, IsString,ValidateIf,IsNotEmpty } from 'class-validator';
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


@ValidateIf(o => o.schedulingType === SchedulingType.WAVE)
@IsNotEmpty({ message: 'slotDurationMinutes is required for WAVE scheduling' })
@IsInt()
slotDurationMinutes?: number;


 @ValidateIf(o => o.schedulingType === SchedulingType.WAVE)
  @IsNotEmpty({ message: 'capacityPerSlot is required for WAVE scheduling' })
  @IsInt()
  capacityPerSlot?: number;

  // capacity is REQUIRED ONLY IF schedulingType is STREAM
  @ValidateIf(o => o.schedulingType === SchedulingType.STREAM)
  @IsNotEmpty({ message: 'capacity is required for STREAM scheduling' })
  @IsInt()
  capacity?: number;
}
