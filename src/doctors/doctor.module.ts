// src/doctors/doctors.module.ts
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DoctorsController } from './doctor.controller';
import { DoctorsService } from './doctor.service';
import { DoctorProfile } from './doctor.entity';
import { User } from 'src/users/user.entity';
import { Specialization } from './specialization.entity';
@Module({
  imports: [TypeOrmModule.forFeature([DoctorProfile, User, Specialization])],
  controllers: [DoctorsController],
  providers: [DoctorsService],
})
export class DoctorsModule {}