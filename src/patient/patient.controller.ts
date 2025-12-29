// src/patient/patient.controller.ts
import { Body, Controller, ForbiddenException, Post, Req, UseGuards } from "@nestjs/common";
import { AuthGuard } from "@nestjs/passport";
import { PatientsService } from "./patient.service.";
import { CreatePatientProfileDto } from "./dto/create-patient-profile.dto";
import { UserRole } from "src/users/user.entity";

@Controller('api/v1/patients')
export class PatientsController {
  constructor(private readonly patientsService: PatientsService) {}

  @Post('profile')
  @UseGuards(AuthGuard('jwt'))
  async setupProfile(@Req() req, @Body() dto: CreatePatientProfileDto) {

    if (req.user.role !== UserRole.PATIENT) {
      throw new ForbiddenException('Only patients can access this onboarding walkthrough');
    }
    return this.patientsService.createProfile(req.user.userId, dto);
  }
}