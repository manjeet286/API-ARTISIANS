import { Entity ,PrimaryGeneratedColumn,Column,CreateDateColumn,OneToOne,JoinColumn,OneToMany } from "typeorm";
import { User } from "src/users/user.entity";
import { Specialization } from "./specialization.entity";
import { DoctorRecurringAvailability } from "./doctor.recurring.entity";
import { DoctorCustomAvailability } from "./doctor_custom_availability.entity";
import { Appointment } from "src/appointments/appointment.entity";
import { ElasticSlot } from "./elastic-slot.entity";
@Entity('doctor_profiles')
export class DoctorProfile {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @OneToMany(() => Specialization, (spec) => spec.doctorProfile, { cascade: true })
  specializations: Specialization[];
  @Column()
  experienceYears: number;

  @Column({ type: 'text', nullable: true })
  bio: string;

  @Column('simple-array', { nullable: true })
  consultationHours: string[]; // e.g., ["9:00-12:00", "14:00-17:00"]

  @OneToOne(() => User, (user) => user.doctorProfile)
  @JoinColumn()
  user: User;
  @OneToMany(
  () => DoctorRecurringAvailability,
  (ra) => ra.doctorProfile,
  { cascade: true },
)
recurringAvailability: DoctorRecurringAvailability[];

@OneToMany(
  () => DoctorCustomAvailability,
  (ca) => ca.doctorProfile,
  { cascade: true },
)
customAvailability: DoctorCustomAvailability[];
@OneToMany(() => Appointment, (appointment) => appointment.doctor)
  appointments: Appointment[];
  // Add this to your DoctorProfile class
@OneToMany(() => ElasticSlot, (slot) => slot.doctor)
elasticSlots: ElasticSlot[];
}