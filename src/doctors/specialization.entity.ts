import { Entity, PrimaryGeneratedColumn, Column, ManyToOne } from 'typeorm';
import { DoctorProfile } from './doctor.entity';

@Entity('specializations')
export class Specialization {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  name: string;

  @ManyToOne(() => DoctorProfile, (profile) => profile.specializations, { onDelete: 'CASCADE' })
  doctorProfile: DoctorProfile;
}