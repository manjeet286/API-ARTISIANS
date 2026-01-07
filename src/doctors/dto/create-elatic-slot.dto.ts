import { IsDateString, IsEnum, IsInt, IsNotEmpty, IsString, Min } from 'class-validator';
import { SchedulingType } from '../doctor.recurring.entity';

export class CreateElasticSlotDto {
  @IsDateString()
  date: string;

  @IsString()
  @IsNotEmpty()
  startTime: string;

  @IsString()
  @IsNotEmpty()
  endTime: string;

  @IsEnum(SchedulingType)
  schedulingType: SchedulingType;

  @IsInt()
  @Min(1)
  baseCapacity: number;

  @IsInt()
  @Min(0)
  extraCapacity: number;
}