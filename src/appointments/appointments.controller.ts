
import { 
  Controller, 
  Post, 
  Get, 
  Patch, 
  Body, 
  Query, 
  Req, 
  UseGuards, 
  Param, 
  ForbiddenException 
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { AppointmentsService } from './appointments.service';
import { BookAppointmentDto } from './dto.ts/book-appointment';
import { AppointmentStatus } from './appointment.entity';
import { UserRole } from 'src/users/user.entity';

@Controller('api/v1/appointments')
@UseGuards(AuthGuard('jwt'))
export class AppointmentsController {
  constructor(private readonly appointmentsService: AppointmentsService) {}

  /**
   * PATIENT: Book a new appointment
   * Objective: Locate doctor and select available slot
   */
  @Post('book')
  async book(@Req() req, @Body() dto: BookAppointmentDto) {
    // Only patients should book appointments
    if (req.user.role !== UserRole.PATIENT) {
      throw new ForbiddenException('Only patients can book appointments');
    }
    return this.appointmentsService.book(req.user.userId, dto);
  }

  /**
   * DOCTOR & PATIENT: View list of appointments
   * Objective: Filter by Upcoming, Confirmed, or Cancelled
   */
  @Get('list')
  async list(@Req() req, @Query('status') status?: AppointmentStatus) {
    return this.appointmentsService.getMyAppointments(
      req.user.userId, 
      req.user.role, 
      status
    );
  }

  /**
   * DOCTOR: View today's specific schedule
   * Objective: Quick access to the daily agenda
   */
  @Get('doctor/today')
  async getToday(@Req() req) {
    if (req.user.role !== UserRole.DOCTOR) {
      throw new ForbiddenException('Only doctors can access the daily schedule');
    }
    return this.appointmentsService.getDoctorsScheduleToday(req.user.userId);
  }

  /**
   * DOCTOR & PATIENT: Update appointment status
   * Objective: Doctor confirms/cancels, Patient only cancels
   */
  @Patch(':id/status')
  async changeStatus(
    @Req() req,
    @Param('id') id: string,
    @Body('status') status: AppointmentStatus,
  ) {
    return this.appointmentsService.updateStatus(
      id, 
      req.user.userId, 
      req.user.role, 
      status
    );
  }
}