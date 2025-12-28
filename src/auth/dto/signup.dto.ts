// src/auth/dto/signup.dto.ts
import { IsEmail, IsEnum, IsString, MinLength,IsNotEmpty } from 'class-validator';
import { UserRole } from '../../users/user.entity';

export class SignupDto {
  @IsEmail()
  email: string;
   @IsString()
  @IsNotEmpty()
  name: string;
  @IsString()
  @MinLength(6)
  password: string;

  @IsEnum(UserRole)
  role: UserRole; // doctor | patient
}
