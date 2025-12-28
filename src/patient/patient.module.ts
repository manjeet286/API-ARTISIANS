import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PatientProfile } from './patient.entity';

@Module({
  imports: [TypeOrmModule.forFeature([PatientProfile])],
  exports: [TypeOrmModule]
})
export class PatientsModule {}