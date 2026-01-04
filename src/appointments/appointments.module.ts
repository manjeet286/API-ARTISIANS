// src/appointments/appointments.module.ts
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Appointment } from './appointment.entity';
import { AppointmentsService } from './appointments.service';
import { AppointmentsController } from './appointments.controller';
import { DoctorsModule } from 'src/doctors/doctor.module';

@Module({
  imports: [TypeOrmModule.forFeature([Appointment]),
DoctorsModule], // 👈 REGISTER HERE
  providers: [AppointmentsService],
  controllers: [AppointmentsController],
  exports: [TypeOrmModule] // Export it if other modules need to use the Appointment Repository
})
export class AppointmentsModule {}