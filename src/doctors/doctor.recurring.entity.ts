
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


@Entity('doctor_recurring_availability')
export class DoctorRecurringAvailability {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'enum', enum: WeekDay })
  day: WeekDay;

  @Column()
  startTime: string; // "10:00"

  @Column()
  endTime: string; // "13:00"

  @Column({
    type: 'enum',
    enum: SchedulingType,
  })
  schedulingType: SchedulingType;

  @Column({nullable:true})
  slotDurationMinutes: number;

  @Column({nullable:true})
  capacityPerSlot: number; // patients allowed

  @ManyToOne(() => DoctorProfile, (d) => d.recurringAvailability, {
    onDelete: 'CASCADE',
  })
  doctorProfile: DoctorProfile;
  @Column({ nullable: true })
capacity: number;
}
