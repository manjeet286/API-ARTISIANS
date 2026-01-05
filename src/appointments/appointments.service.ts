import { Injectable ,NotAcceptableException,BadGatewayException,BadRequestException,NotFoundException,ForbiddenException} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Not } from 'typeorm';
import { Appointment,AppointmentStatus } from './appointment.entity';
import { DoctorsService } from 'src/doctors/doctor.service';
import { BookAppointmentDto } from './dto.ts/book-appointment';
@Injectable()
export class AppointmentsService {
  constructor(
    @InjectRepository(Appointment)
    private appointmentRepo: Repository<Appointment>,
    private doctorsService: DoctorsService,
  ) {}

  /**
   * PATIENT EXPERIENCE: Book an appointment
   */
  async book(patientUserId: string, dto: BookAppointmentDto) {
    const availability = await this.doctorsService.getAvailabilityForDate(dto.doctorProfileId, dto.date);

    const slot = availability.slots.find((s) => s.startTime === dto.startTime);
    if (!slot) throw new BadRequestException('The selected slot is not available');

   
     // 1. CHECK: Prevent duplicate appointments with the SAME doctor on the SAME day
  const existingWithDoctor = await this.appointmentRepo.findOne({
    where: {
      patient: { id: patientUserId },
      doctor: { id: dto.doctorProfileId },
      appointmentDate: dto.date,
      status: Not(AppointmentStatus.CANCELLED),
    },
  });

  if (existingWithDoctor) {
    throw new BadRequestException('You already have an appointment with this doctor on this date.');
  }
  const [hours] = dto.startTime.split(':').map(Number);
  const isRequestedMorning = hours < 12;

  // Fetch all active appointments for the patient on that specific day
  const dailyAppointments = await this.appointmentRepo.find({
    where: {
      patient: { id: patientUserId },
      appointmentDate: dto.date,
      status: Not(AppointmentStatus.CANCELLED),
    },
  });

  const sessionConflict = dailyAppointments.some((app) => {
    const [appHours] = app.startTime.split(':').map(Number);
    const isAppMorning = appHours < 12;
    return isRequestedMorning === isAppMorning; // Conflict if both are morning or both are evening
  });
if (sessionConflict) {
    const sessionName = isRequestedMorning ? 'Morning (Before 12 PM)' : 'Evening (After 12 PM)';
    throw new BadRequestException(`You already have a booked appointment in the ${sessionName} session for this day.`);
  }
   const bookedCount = await this.appointmentRepo.count({
      where: {
        doctor: { id: dto.doctorProfileId },
        appointmentDate: dto.date,
        startTime: dto.startTime,
        status: Not(AppointmentStatus.CANCELLED),
      },
    });

    if (slot.capacity && bookedCount >= slot.capacity) {
      throw new BadRequestException('This slot is fully booked');
    }

    const appointment = this.appointmentRepo.create({
      appointmentDate: dto.date,
      startTime: dto.startTime, // Scheduling Time
      endTime: slot.endTime,
      reportingTime: this.calculateReportingTime(dto.startTime), // Reporting Time
      doctor: { id: dto.doctorProfileId },
      patient: { id: patientUserId },
      status: AppointmentStatus.UPCOMING,
    });

    return await this.appointmentRepo.save(appointment);
  }

  /**
   * DOCTOR & PATIENT EXPERIENCE: Fetch list with filters
   */
  async getMyAppointments(userId: string, role: string, status?: AppointmentStatus) {
    const query: any = {};
    if (role === 'doctor') {
      query.doctor = { user: { id: userId } };
    } else {
      query.patient = { id: userId };
    }

    if (status) query.status = status;

    return await this.appointmentRepo.find({
      where: query,
      relations: ['doctor', 'doctor.user', 'patient'],
      order: { appointmentDate: 'DESC', startTime: 'ASC' },
    });
  }

  /**
   * UPDATION LOGIC: Strictly controlled by Role
   */
  async updateStatus(appointmentId: string, userId: string, role: string, newStatus: AppointmentStatus) {
    // 1. Ownership Check
    const query: any = { id: appointmentId };
    if (role === 'doctor') query.doctor = { user: { id: userId } };
    else query.patient = { id: userId };

    const appointment = await this.appointmentRepo.findOne({ 
        where: query,
        relations: ['doctor', 'doctor.user', 'patient'] 
    });
    if (!appointment) throw new NotFoundException('Appointment not found');

    // 2. Role-Based Permissions Logic
    if (role === 'patient') {
      // Patients can ONLY cancel their own appointment
      if (newStatus !== AppointmentStatus.CANCELLED) {
        throw new ForbiddenException('Patients can only cancel appointments. Confirmation is reserved for doctors.');
      }
    }

    if (role === 'doctor') {
      // Doctors can Confirm OR Cancel
      const allowed = [AppointmentStatus.CONFIRMED, AppointmentStatus.CANCELLED];
      if (!allowed.includes(newStatus)) {
        throw new BadRequestException('Doctors can only set status to CONFIRMED or CANCELLED.');
      }
    }

    // 3. Update and Save
    appointment.status = newStatus;
    const updated = await this.appointmentRepo.save(appointment);

    // 4. TRIGGER NOTIFICATION (Objective for Week 2)
    this.triggerNotification(updated, role);

    return updated;
  }

  private triggerNotification(app: Appointment, actionBy: string) {
    const doctorName = app.doctor.user.name;
    if (app.status === AppointmentStatus.CONFIRMED) {
      console.log(`[Notification to Patient]: Your appointment with Dr. ${doctorName} on ${app.appointmentDate} at ${app.startTime} is confirmed.`);
    } else if (app.status === AppointmentStatus.CANCELLED) {
      const target = actionBy === 'doctor' ? 'Patient' : 'Doctor';
      console.log(`[Notification to ${target}]: The appointment on ${app.appointmentDate} at ${app.startTime} has been cancelled.`);
    }
  }

  private calculateReportingTime(startTime: string): string {
    const [hours, minutes] = startTime.split(':').map(Number);
    let totalMinutes = hours * 60 + minutes - 15;
    const h = Math.floor(totalMinutes / 60).toString().padStart(2, '0');
    const m = (totalMinutes % 60).toString().padStart(2, '0');
    return `${h}:${m}`;
  }
  async getDoctorsScheduleToday(doctorUserId: string) {
  // Get current date in YYYY-MM-DD format
  const today = new Date().toISOString().split('T')[0];

  return await this.appointmentRepo.find({
    where: {
      doctor: { user: { id: doctorUserId } },
      appointmentDate: today,
      status: Not(AppointmentStatus.CANCELLED), // Usually doctors only want to see active visits
    },
    relations: ['patient'],
    order: { startTime: 'ASC' }, // Sort by time so the earliest appointment is first
  });
}
}