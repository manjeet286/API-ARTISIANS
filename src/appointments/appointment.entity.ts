import { Entity, PrimaryGeneratedColumn, Column, OneToOne, JoinColumn,ManyToOne ,CreateDateColumn } from "typeorm";
import { User } from "src/users/user.entity";
import { DoctorProfile } from "src/doctors/doctor.entity";

export enum AppointmentStatus {
  UPCOMING = 'upcoming',
  CONFIRMED = 'confirmed',
  CANCELLED = 'cancelled',
}

@Entity('appointments')
export class Appointment {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'date' })
  appointmentDate: string;

  @Column()
  startTime: string;

  @Column()
  endTime: string;

  @Column()
  reportingTime: string;

  @Column({ type: 'enum', enum: AppointmentStatus, default: AppointmentStatus.UPCOMING })
  status: AppointmentStatus;

  // ✅ Relationship to Patient (User)
  @ManyToOne(() => User, (user) => user.patientAppointments, { onDelete: 'CASCADE' })
  patient: User;

  // ✅ Relationship to Doctor
  @ManyToOne(() => DoctorProfile, (doctor) => doctor.appointments, { onDelete: 'CASCADE' })
  doctor: DoctorProfile;
}