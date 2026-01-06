// src/appointments/appointments.module.ts
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Appointment } from './appointment.entity';
import { AppointmentsService } from './appointments.service';
import { AppointmentsController } from './appointments.controller';

@Module({
  imports: [TypeOrmModule.forFeature([Appointment])], // 👈 REGISTER HERE
  providers: [AppointmentsService],
  controllers: [AppointmentsController],
  exports: [TypeOrmModule] // Export it if other modules need to use the Appointment Repository
})
export class AppointmentsModule {}