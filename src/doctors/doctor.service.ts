
import { Injectable, NotFoundException ,BadRequestException} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { DoctorProfile } from './doctor.entity';
import { User } from 'src/users/user.entity';
import { CreateDoctorProfileDto } from './dto/create-doctor-profile.dto';
import { Specialization } from './specialization.entity';
import { CreateCustomAvailabilityDto } from './dto/create-custom-availability.dto';
import { CreateRecurringAvailabilityDto } from './dto/create-recurring-availability.dto';
import { DoctorCustomAvailability } from './doctor_custom_availability.entity';
import { DoctorRecurringAvailability } from './doctor.recurring.entity';
import { SchedulingType } from './doctor.recurring.entity';
import { UpdateCustomAvailabilityDto } from './dto/update-custom-availability.dto';
import { ElasticSlot } from './elastic-slot.entity';
import { ExpandElasticSlotDto } from './dto/expand-elastic-slot';
const MAX_EXPAND_SLOTS = 12;

@Injectable()
export class DoctorsService {
  constructor(
    @InjectRepository(DoctorProfile)
    private profileRepo: Repository<DoctorProfile>,
    @InjectRepository(User)
    private userRepo: Repository<User>,
    @InjectRepository(DoctorRecurringAvailability)
private recurringRepo: Repository<DoctorRecurringAvailability>,

@InjectRepository(DoctorCustomAvailability)
private customRepo: Repository<DoctorCustomAvailability>,
@InjectRepository(ElasticSlot)
    private elasticRepo: Repository<ElasticSlot>,
  ) {}


async createProfile(userId: string, dto: CreateDoctorProfileDto) {
  const user = await this.userRepo.findOne({ where: { id: userId } });
  if (!user) throw new NotFoundException('User not found');

  // Convert string array from DTO to entity array
  const specializationEntities = dto.specializations.map((name) => {
    const spec = new Specialization();
    spec.name = name;
    return spec;
  });
  const profile = this.profileRepo.create({
    experienceYears: dto.experienceYears,
    bio: dto.bio,
    consultationHours: dto.consultationHours,
    specializations: specializationEntities, 
    user: user,
  });

  return await this.profileRepo.save(profile);
}

  async updateHours(userId: string, hours: string[]) {
    const profile = await this.profileRepo.findOne({
      where: { user: { id: userId } },
    });

    if (!profile) {
      throw new NotFoundException('Doctor profile not found. Please complete onboarding first.');
    }

    profile.consultationHours = hours;
    return await this.profileRepo.save(profile);
  }
  private validateTimeRange(startTime: string, endTime: string) {
    const start = this.parseTimeToMinutes(startTime);
    const end = this.parseTimeToMinutes(endTime);
    if (start >= end) {
      throw new BadRequestException('End time must be after start time');
    }
  }
  async addRecurringAvailability(
  userId: string,
  dto: CreateRecurringAvailabilityDto,
  
) {
    this.validateTimeRange(dto.startTime, dto.endTime)
  const profile = await this.profileRepo.findOne({
    where: { user: { id: userId } },
  });

  if (!profile) {
    throw new NotFoundException('Doctor profile not found');
  }
  const existing = await this.recurringRepo.findOne({
      where: { 
        doctorProfile: { id: profile.id }, 
        day: dto.day,
        startTime: dto.startTime // Simplified duplicate check
      }
    });

    if (existing) {
      throw new BadRequestException(`Availability for ${dto.day} at ${dto.startTime} already exists.`);
    }

  const availability = this.recurringRepo.create({
    ...dto,
    doctorProfile: profile,
  });

  return this.recurringRepo.save(availability);
}
async addCustomAvailability(
  userId: string,
  dto: CreateCustomAvailabilityDto,
) {
  const profile = await this.profileRepo.findOne({
    where: { user: { id: userId } },
  });

  if (!profile) {
    throw new NotFoundException('Doctor profile not found');
  }
  const existing = await this.customRepo.findOne({
      where: { 
        doctorProfile: { id: profile.id }, 
        date: dto.date,
        startTime: dto.startTime 
      }
    });

    if (existing) {
      throw new BadRequestException(`Custom override for ${dto.date} at ${dto.startTime} already exists.`);
    }

  const availability = this.customRepo.create({
    ...dto,
    doctorProfile: profile,
  });

  return this.customRepo.save(availability);
}

async getAvailabilityForDate(userId: string, date: string) {
  const profile = await this.profileRepo.findOne({
    where: { user: { id: userId } }, // Look for profile linked to this User UUID
    relations: ['recurringAvailability', 'customAvailability'],
  });

  if (!profile) {
    throw new NotFoundException('Doctor profile not found. Please complete onboarding.');
  }
  let selectedAvailability: any[] = [];
  let source = 'recurring';

  const custom = profile.customAvailability.find(
    (c) => c.date.toString() === date.toString()
  );

  if (custom) {
    source = 'custom';
    selectedAvailability = [custom];
  } else {
    const weekday = new Date(date).toLocaleDateString('en-US', { weekday: 'long' }).toLowerCase();
    const recurringRules = profile.recurringAvailability.filter((r) => r.day === weekday);
    if (recurringRules.length > 0) {
      selectedAvailability = [recurringRules[recurringRules.length - 1]];
    }
  }

  if (selectedAvailability.length === 0) {
    return { date, source: 'none', totalSlots: 0, slots: [] };
  }

  // Generate slots using the expanded times directly from the record
  const slots = selectedAvailability.flatMap(avail => 
    this.generateSlots(avail, avail.schedulingType, avail.slotDurationMinutes)
  );

  return {
    date,
    source, // If it was expanded, the times here will already be the new ones
    schedulingType: selectedAvailability[0].schedulingType,
    totalSlots: slots.length,
    slots,
  };
}

private generateSlots(data: any, type: SchedulingType, duration?: number) {
  const slots: any[] = [];

  if (type === SchedulingType.STREAM) {
    slots.push({
      startTime: data.startTime,
      endTime: data.endTime,
      capacity: data.capacity, 
      type: 'FIXED_CONSULTATION_WINDOW'
    });
  } 
  else if (type === SchedulingType.WAVE) {
    const startMinutes = this.parseTimeToMinutes(data.startTime);
    const endMinutes = this.parseTimeToMinutes(data.endTime);
    const slotDuration = duration || 15;

    let currentPointer = startMinutes;
    while (currentPointer + slotDuration <= endMinutes) {
      slots.push({
        startTime: this.minutesToTime(currentPointer),
        endTime: this.minutesToTime(currentPointer + slotDuration),
        capacity: data.capacityPerSlot,
        type: 'WAVE_INTERVAL'
      });
      currentPointer += slotDuration;
    }
  }
  return slots;
}

// Helper: "09:00" -> 540
private parseTimeToMinutes(time: string): number {
  const [hours, minutes] = time.split(':').map(Number);
  return hours * 60 + minutes;
}

// Helper: 540 -> "09:00"
private minutesToTime(minutes: number): string {
  const h = Math.floor(minutes / 60).toString().padStart(2, '0');
  const m = (minutes % 60).toString().padStart(2, '0');
  return `${h}:${m}`;
}

// src/doctors/doctors.service.ts

async searchDoctors(query: { id?: string; specialization?: string; name?: string }) {
  const qb = this.profileRepo.createQueryBuilder('profile')
    .leftJoinAndSelect('profile.user', 'user')
    .leftJoinAndSelect('profile.specializations', 'specializations');

  // Filter by Doctor ID
  if (query.id) {
    qb.andWhere('profile.id = :id', { id: query.id });
  }

  // Filter by Specialization Name (Partial match)
  if (query.specialization) {
    qb.andWhere('specializations.name ILIKE :spec', { spec: `%${query.specialization}%` });
  }

  // Filter by Doctor Name (from User table)
  if (query.name) {
    qb.andWhere('user.name ILIKE :name', { name: `%${query.name}%` });
  }

  const results = await qb.getMany();
  
  if (results.length === 0) {
    throw new NotFoundException('No doctors found matching your criteria');
  }

  return results;
}
// src/doctors/doctors.service.ts

async removeCustomAvailability(userId: string, availabilityId: string) {
  // Find the availability and ensure it belongs to the doctor making the request
  const availability = await this.customRepo.findOne({
    where: { 
      id: availabilityId, 
      doctorProfile: { user: { id: userId } } 
    },
  });

  if (!availability) {
    throw new NotFoundException('Custom availability record not found or unauthorized');
  }

  await this.customRepo.remove(availability);
  return { message: 'Custom override removed. Falling back to recurring schedule.' };
}
async updateCustomAvailability(
  userId: string, 
  availabilityId: string, 
  dto: UpdateCustomAvailabilityDto
) {
  // Find the record and ensure it belongs to the logged-in doctor
  const availability = await this.customRepo.findOne({
    where: { 
      id: availabilityId, 
      doctorProfile: { user: { id: userId } } 
    },
  });

  if (!availability) {
    throw new NotFoundException('Custom availability record not found or unauthorized');
  }

  // Merge the new changes into the existing record
  Object.assign(availability, dto);

  return await this.customRepo.save(availability);
}
// src/doctors/doctors.service.ts

// src/doctors/doctors.service.ts

async expandExistingSchedule(userId: string, dto: ExpandElasticSlotDto) {
  // 1. Find the record using the ID from the JSON body (dto.availabilityId)
  let availability: any = await this.recurringRepo.findOne({
    where: { id: dto.availabilityId, doctorProfile: { user: { id: userId } } },
  });

  if (!availability) {
    availability = await this.customRepo.findOne({
      where: { id: dto.availabilityId, doctorProfile: { user: { id: userId } } },
    });
  }

  if (!availability) throw new NotFoundException('Availability record not found or unauthorized');

  // 2. Expand Logic
  if (dto.startTime) availability.startTime = dto.startTime;
  if (dto.endTime) availability.endTime = dto.endTime;

  this.validateTimeRange(availability.startTime, availability.endTime);

  // 3. Expand Capacity based on Type
  if (dto.additionalCapacity) {
    if (availability.schedulingType === SchedulingType.STREAM) {
      availability.capacity = (Number(availability.capacity) || 0) + dto.additionalCapacity;
    } else {
      availability.capacityPerSlot = (Number(availability.capacityPerSlot) || 0) + dto.additionalCapacity;
    }
  }

  // 4. Save and Return
  const saved = availability instanceof DoctorRecurringAvailability 
    ? await this.recurringRepo.save(availability) 
    : await this.customRepo.save(availability);

  return {
    message: 'Schedule expanded successfully',
    schedulingType: saved.schedulingType,
    updatedSchedule: saved
  };
}
}