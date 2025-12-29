// src/patient/patient.service.ts
import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { PatientProfile } from './patient.entity';
import { User } from 'src/users/user.entity';
import { CreatePatientProfileDto } from './dto/create-patient-profile.dto';

@Injectable()
export class PatientsService {
  constructor(
    @InjectRepository(PatientProfile)
    private patientProfileRepo: Repository<PatientProfile>,
    @InjectRepository(User)
    private userRepo: Repository<User>,
  ) {}

  async createProfile(userId: string, dto: CreatePatientProfileDto) {
    const user = await this.userRepo.findOne({ where: { id: userId } });
    if (!user) {
      throw new NotFoundException('User not found'); //
    }

    const profile = this.patientProfileRepo.create({
      ...dto,
      user: user, // Establishing the 1:1 relationship
    });

    return await this.patientProfileRepo.save(profile);
  }
}