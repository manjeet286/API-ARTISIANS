import { IsDateString, IsEnum, IsInt, IsString,ValidateIf,IsNotEmpty } from 'class-validator';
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
