// src/doctors/doctors.controller.ts
import { Controller, Post, Body, UseGuards, Req, ForbiddenException, Patch } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { DoctorsService } from './doctor.service';
import { CreateDoctorProfileDto } from './dto/create-doctor-profile.dto';
import { UserRole } from 'src/users/user.entity';

@Controller('api/v1/doctors')
export class DoctorsController {
  constructor(private readonly doctorsService: DoctorsService) {}

  @Post('profile')
  @UseGuards(AuthGuard('jwt')) 
  async setupProfile(@Req() req, @Body() dto: CreateDoctorProfileDto) {
    
    if (req.user.role !== UserRole.DOCTOR) {
      throw new ForbiddenException('Only doctors can access this profile setup');
    }
    return this.doctorsService.createProfile(req.user.userId, dto);
  }
  @Patch('availability')
@UseGuards(AuthGuard('jwt'))
async updateAvailability(@Req() req, @Body('hours') hours: string[]) {
  return this.doctorsService.updateHours(req.user.userId, hours);
}
}