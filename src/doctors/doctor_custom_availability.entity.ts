import { Entity, PrimaryGeneratedColumn, Column, OneToOne, JoinColumn,ManyToOne } from "typeorm";
import { DoctorProfile } from "./doctor.entity";
enum WeekDay {
  MONDAY = 'monday',
  TUESDAY = 'tuesday',
  WEDNESDAY = 'wednesday',
  THURSDAY = 'thursday',
  FRIDAY = 'friday',
  SATURDAY = 'saturday',
  SUNDAY = 'sunday',
}
export enum SchedulingType {
  STREAM = 'stream', // fixed slots
  WAVE = 'wave',     // window-based
}
@Entity('doctor_custom_availability')
export class DoctorCustomAvailability {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'date' })
  date: string; // "2025-09-25"

  @Column()
  startTime: string;

  @Column()
  endTime: string;

  @Column({
    type: 'enum',
    enum: SchedulingType,
  })
  schedulingType: SchedulingType;

  @Column({nullable:true})
  slotDurationMinutes: number;

@Column({ nullable: true })
capacity: number;
@Column({ nullable: true }) // ✅ Add nullable: true
  capacityPerSlot: number;

  @ManyToOne(() => DoctorProfile, (d) => d.customAvailability, {
    onDelete: 'CASCADE',
  })
  doctorProfile: DoctorProfile;
}
