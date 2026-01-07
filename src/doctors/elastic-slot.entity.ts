import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, OneToMany } from 'typeorm';
import { DoctorProfile } from './doctor.entity';
import { Appointment } from 'src/appointments/appointment.entity';
import { SchedulingType } from './doctor.recurring.entity'; // Import the enum

@Entity('elastic_slots')
export class ElasticSlot {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'date' })
  date: string;

  @Column()
  startTime: string;

  @Column()
  endTime: string;

  // ✅ ADD THIS COLUMN
  @Column({
    type: 'enum',
    enum: SchedulingType,
    default: SchedulingType.STREAM
  })
  schedulingType: SchedulingType;

  @Column({ default: 0 })
  baseCapacity: number;

  @Column({ default: 0 })
  extraCapacity: number;

  @ManyToOne(() => DoctorProfile, (doctor) => doctor.elasticSlots)
  doctor: DoctorProfile;

  @OneToMany(() => Appointment, (appointment) => appointment.elasticSlot)
  appointments: Appointment[];
}