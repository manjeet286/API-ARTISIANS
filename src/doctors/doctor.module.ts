// src/doctors/doctors.module.ts
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DoctorsController } from './doctor.controller';
import { DoctorsService } from './doctor.service';
import { DoctorProfile } from './doctor.entity';
import { User, UserRole } from 'src/users/user.entity';
import { Specialization } from './specialization.entity';
import { DoctorCustomAvailability } from './doctor_custom_availability.entity';
import { DoctorRecurringAvailability } from './doctor.recurring.entity';
import { Appointment } from 'src/appointments/appointment.entity';
import { ElasticSlot } from './elastic-slot.entity';
@Module({
  imports: [
    TypeOrmModule.forFeature([
      DoctorProfile,
      DoctorRecurringAvailability,
      DoctorCustomAvailability,
      User,
      Specialization,
      Appointment,
      ElasticSlot
    ]),
  ],
  controllers: [DoctorsController],
  providers: [DoctorsService],
  exports:[DoctorsService]
})
export class DoctorsModule {}