import { IsOptional, IsString, IsInt, Min ,IsUUID ,IsNotEmpty } from 'class-validator';

export class ExpandElasticSlotDto {
  @IsOptional()
  @IsString()
  startTime?: string; // e.g., Change 14:00 to 13:00

  @IsOptional()
  @IsString()
  endTime?: string; 
  @IsUUID()
  @IsNotEmpty()
  availabilityId: string // e.g., Change 18:00 to 19:00

  @IsOptional()
  @IsInt()
  @Min(0)
  additionalCapacity?: number; 
}