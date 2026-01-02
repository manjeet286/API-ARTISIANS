import { DoctorProfile } from "src/doctors/doctor.entity";
import { PatientProfile } from "src/patient/patient.entity";
import { OneToOne, Entity, PrimaryGeneratedColumn, Column, CreateDateColumn,OneToMany } from "typeorm";
import { Appointment } from "src/appointments/appointment.entity";
export enum UserRole{

     DOCTOR='doctor',

     PATIENT='patient'





}
@Entity('users')
export class User {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true })
  email: string;

  @Column()
  password: string;
    @Column({nullable:true}) 
  name: string;

  @Column({
    type: 'enum',
    enum: UserRole,
    default: UserRole.PATIENT,
  })
  role: UserRole;

  @Column({ default: false })
  isVerified: boolean;

  // Relation to Doctor Profile
  @OneToOne(() => DoctorProfile, (profile) => profile.user)
  doctorProfile: DoctorProfile;

  // Relation to Patient Profile
  @OneToOne(() => PatientProfile, (profile) => profile.user)
  patientProfile: PatientProfile;
  @Column({ type:'varchar' ,nullable: true  })
  refreshTokenHash: string | null;


  @CreateDateColumn() // Use the decorator to automate the date
  createdAt: Date;
  @OneToMany(() => Appointment, (appointment) => appointment.patient)
  patientAppointments: Appointment[];
 
}