// src/doctors/doctors.module.ts
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DoctorProfile } from './doctor.entity';

@Module({
  imports: [TypeOrmModule.forFeature([DoctorProfile])],
  exports: [TypeOrmModule] // Export so other modules can see the entity
})
export class DoctorsModule {}