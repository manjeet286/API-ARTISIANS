// src/doctors/doctors.controller.ts
import { Controller, Post, Body, UseGuards, Req, ForbiddenException, Patch,Get,Query,Delete,Param } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { DoctorsService } from './doctor.service';
import { CreateDoctorProfileDto } from './dto/create-doctor-profile.dto';
import { UserRole } from 'src/users/user.entity';
import { CreateCustomAvailabilityDto } from './dto/create-custom-availability.dto';
import { CreateRecurringAvailabilityDto } from './dto/create-recurring-availability.dto';
import { UpdateCustomAvailabilityDto } from './dto/update-custom-availability.dto';
import { ExpandElasticSlotDto } from './dto/expand-elastic-slot';
import { CreateElasticSlotDto } from './dto/create-elatic-slot.dto';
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
@Post('availability/recurring')
@UseGuards(AuthGuard('jwt'))
async setRecurringAvailability(
  @Req() req,
  @Body() dto: CreateRecurringAvailabilityDto,
) {
  if (req.user.role !== UserRole.DOCTOR) {
    throw new ForbiddenException('Only doctors can set availability');
  }

  return this.doctorsService.addRecurringAvailability(req.user.userId, dto);
}
@Post('availability/custom')
@UseGuards(AuthGuard('jwt'))
async setCustomAvailability(
  @Req() req,
  @Body() dto: CreateCustomAvailabilityDto,
) {
  if (req.user.role !== UserRole.DOCTOR) {
    throw new ForbiddenException('Only doctors can set availability');
  }

  return this.doctorsService.addCustomAvailability(req.user.userId, dto);
}
@Get('availability')
@UseGuards(AuthGuard('jwt'))
async getAvailability(
  @Req() req,
  @Query('date') date: string,
) {
  if (req.user.role !== UserRole.DOCTOR) {
    throw new ForbiddenException('Only doctors allowed');
  }

  return this.doctorsService.getAvailabilityForDate(
    req.user.userId,
    date,
  );
}
@Get('search')

async search(
  @Query('id') id?: string,
  @Query('specialization') specialization?: string,
  @Query('name') name?: string,
) {
  return this.doctorsService.searchDoctors({ id, specialization, name });
}
@Delete('availability/custom/:id')
@UseGuards(AuthGuard('jwt'))
async deleteCustom(
  @Req() req,
  @Param('id') id: string
) {
  if (req.user.role !== UserRole.DOCTOR) {
    throw new ForbiddenException('Only doctors can manage availability');
  }
  return this.doctorsService.removeCustomAvailability(req.user.userId, id);
}
@Patch('availability/custom/:id')
@UseGuards(AuthGuard('jwt'))
async updateCustom(
  @Req() req,
  @Param('id') id: string,
  @Body() dto: UpdateCustomAvailabilityDto
) {
  if (req.user.role !== UserRole.DOCTOR) {
    throw new ForbiddenException('Only doctors can modify availability');
  }
  return this.doctorsService.updateCustomAvailability(req.user.userId, id, dto);
} 

  @Patch('availability/expand') // Removed /elastic/:id/expand
@UseGuards(AuthGuard('jwt'))
async expandSchedule(
  @Req() req,
  @Body() dto: ExpandElasticSlotDto
) {
  if (req.user.role !== UserRole.DOCTOR) {
    throw new ForbiddenException('Only doctors can expand scheduling');
  }
  // Passing only 2 arguments now
  return this.doctorsService.expandExistingSchedule(req.user.userId, dto);
}
   
}