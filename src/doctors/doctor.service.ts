// src/doctors/doctors.service.ts
import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { DoctorProfile } from './doctor.entity';
import { User } from 'src/users/user.entity';
import { CreateDoctorProfileDto } from './dto/create-doctor-profile.dto';
import { Specialization } from './specialization.entity';
@Injectable()
export class DoctorsService {
  constructor(
    @InjectRepository(DoctorProfile)
    private profileRepo: Repository<DoctorProfile>,
    @InjectRepository(User)
    private userRepo: Repository<User>,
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
}