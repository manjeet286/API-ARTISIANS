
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
async getAvailabilityForDate(profileId: string, date: string) {
   const profile = await this.profileRepo.findOne({
      // ✅ FIX 1: Use 'profileId' (the variable passed to the function)
      // ✅ FIX 2: Search by 'id' directly to match your Postman Profile UUID
      where: { id: profileId }, 
      relations: ['recurringAvailability', 'customAvailability'],
    });

    if (!profile) throw new NotFoundException('Doctor profile not found');

    let selectedAvailability: any[] = [];
    let source = 'recurring';

    // 1. IMPROVED CUSTOM CHECK: Ensure string comparison is clean
    const custom = profile.customAvailability.find(
      (c) => c.date.toString() === date.toString()
    );

    if (custom) {
      source = 'custom';
      selectedAvailability = [custom]; // Use ONLY the custom rule
    } else {
      const weekday = new Date(date).toLocaleDateString('en-US', { weekday: 'long' }).toLowerCase();
      
      // 2. IMPROVED RECURRING CHECK: 
      // If you have multiple rules for Monday, this picks only the LAST one added
      const recurringRules = profile.recurringAvailability.filter((r) => r.day === weekday);
      if (recurringRules.length > 0) {
        selectedAvailability = [recurringRules[recurringRules.length - 1]];
      }
    }

    if (selectedAvailability.length === 0) {
      return { date, source: 'none', totalSlots: 0, slots: [] };
    }

    const slots = selectedAvailability.flatMap(avail => this.generateSlots(avail));

    return {
      date,
      source,
      schedulingType: selectedAvailability[0].schedulingType,
      totalSlots: slots.length,
      slots,
    };
}

 // src/doctors/doctors.service.ts
private generateSlots(avail: any) {
  const slots: any[] = [];

  // ✅ EDGE CASE 1: STREAM (Fixed Consultation Window)
  // No need for duration or minute parsing here.
  if (avail.schedulingType === SchedulingType.STREAM) {
    slots.push({
      startTime: avail.startTime,
      endTime: avail.endTime,
      capacity: avail.capacity, // Total window capacity
      type: 'FIXED_CONSULTATION_WINDOW'
    });
    return slots; // Exit early to prevent unnecessary calculations
  }

  // ✅ EDGE CASE 2: WAVE (Interval-based)
  if (avail.schedulingType === SchedulingType.WAVE) {
    // Move these inside so they only run if it's actually a WAVE
    const startMinutes = this.parseTimeToMinutes(avail.startTime);
    const endMinutes = this.parseTimeToMinutes(avail.endTime);
    const duration = avail.slotDurationMinutes;

    // Safety Check: If duration is missing/zero, return empty to avoid infinite loop
    if (!duration || duration <= 0) return [];

    let currentPointer = startMinutes;
    while (currentPointer + duration <= endMinutes) {
      slots.push({
        startTime: this.minutesToTime(currentPointer),
        endTime: this.minutesToTime(currentPointer + duration),
        capacity: avail.capacityPerSlot,
        type: 'WAVE_INTERVAL'
      });
      currentPointer += duration;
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
}