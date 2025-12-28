import { BadRequestException, Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { User,UserRole } from "src/users/user.entity";
import { Repository } from "typeorm";
import { SignupDto } from "./dto/signup.dto";
import { SigninDto } from "./dto/signin.dto";
import * as bcrypt from 'bcrypt'
import { JwtService } from "@nestjs/jwt";
import { VerificationToken } from "./entities/verification-token.entity";
import { MailService } from "src/mail/mail.service";
import { VerifyOtpDto } from "./dto/VerfiyOtpDto";
import { userInfo } from "os";
@Injectable()


export class AuthService{
      
    constructor(
        @InjectRepository(User)
    private userRepo: Repository<User>,

    @InjectRepository(VerificationToken)
    private tokenRepo: Repository<VerificationToken>,

    private mailService: MailService,
    private jwtService: JwtService,

    ){}
    
   async signup(dto:SignupDto){
             const existingUser= await this.userRepo.findOne({
                 where:{email:dto.email},
             })
             if(existingUser)
             {
                  throw new BadRequestException('Email Already Registered');
             }
             const hashPassword= await bcrypt.hash(dto.password,10)
             const user=this.userRepo.create({
               name: dto.name,     
              email:dto.email,
                   password:hashPassword,
                   role:dto.role
             })
             await this.userRepo.save(user);
               const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const otpHash = await bcrypt.hash(otp, 10);

    const token = this.tokenRepo.create({
      otpHash,
      user,
      expiresAt: new Date(Date.now() + 10 * 60 * 1000),
    });
    await this.mailService.sendOtp(user.email, otp);
    await this.tokenRepo.save(token);
             return {
                 message:'Signup successful. OTP sent to email.',
                 userId:user.id,
                 role:user.role,
             }
      }
       async signin(dto:SigninDto){
            const user = await this.userRepo.findOne({
      where: { email: dto.email },
    });

    if (!user) {
      throw new BadRequestException('Invalid credentials');
    }

    const match = await bcrypt.compare(
      dto.password,
      user.password,
    );

    if (!match) {
      throw new BadRequestException('Invalid credentials');
    }
    const accessToken = this.jwtService.sign(
    { sub: user.id, role: user.role },
    { expiresIn: '15m' },
  );

  // REFRESH TOKEN (long life)
  const refreshToken = this.jwtService.sign(
    { sub: user.id },
    { expiresIn: '7d' },
  );

  // store HASHED refresh token
  const refreshHash = await bcrypt.hash(refreshToken, 10);
  await this.userRepo.update(user.id, {
    refreshTokenHash: refreshHash,
  });
console.log(refreshToken)
    return {
      message: 'Signin successful',
      accesstoken:accessToken,
      refreshToken:refreshToken,
      userId: user.id,
      role: user.role,
      
    };
      }
    async signout(userId: string) { 
  await this.userRepo.update(userId, { refreshTokenHash: null });
  return { message: 'Signout successful' };
}
      async verifyOtp(userId:string,otp:string)
      {
          const token= await this.tokenRepo.findOne({
              where:{user:{id:userId},used:false},
              order:{createdAt:'DESC'}
          })
          if(!token || token.expiresAt<new Date())
          {
               throw new BadRequestException('Invalid or expired OTP')
             
          }
          const Match= await bcrypt.compare(otp,token.otpHash);
          if(!Match)
          {
             throw new BadRequestException('Invalid OTP');
          }
          token.used = true;
  await this.tokenRepo.save(token);
  await this.userRepo.update(userId, { isVerified: true });

  return { message: 'Account verified successfully' };
      }

}