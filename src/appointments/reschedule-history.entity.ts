import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, CreateDateColumn } from 'typeorm';
import { Appointment } from './appointment.entity';

@Entity('reschedule_history')
export class RescheduleHistory {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  previousDate: string;

  @Column()
  previousTime: string;

  @Column({ nullable: true })
  reason: string;

  @CreateDateColumn()
  rescheduledAt: Date;

  @ManyToOne(() => Appointment, (app) => app.rescheduleHistory, { onDelete: 'CASCADE' })
  appointment: Appointment;
}