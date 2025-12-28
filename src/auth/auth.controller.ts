import { Body, Controller,Post,Res } from "@nestjs/common";
import { AuthService } from "./auth.service";
import { SignupDto } from "./dto/signup.dto";
import { SigninDto } from "./dto/signin.dto";
import { VerifyOtpDto } from "./dto/VerfiyOtpDto";
import { AuthGuard } from "@nestjs/passport";
import { UseGuards,Req } from "@nestjs/common";
import type { Response } from "express";
@Controller('api/v1/auth')
export class AuthController{
        constructor(private readonly authService:AuthService){}
    
  @Post('signup')
  signup(@Body() dto:SignupDto) {
    return this.authService.signup(dto);
  }

  @Post('signin')
  async signin(
    @Body() dto: SigninDto,
    @Res({ passthrough: true }) res: Response
  ) {
    const result = await this.authService.signin(dto);

    
    res.cookie('accesstoken', result.accesstoken, {
      httpOnly: true,     // Protects against XSS
      secure: false,      // Set to true in production with HTTPS
      sameSite: 'lax',    // CSRF protection
      maxAge: 24 * 60 * 60 * 1000, // 1 day expiry
    });
      res.cookie('refreshtoken', result.refreshToken, {
      httpOnly: true,
      sameSite: 'lax',
      path: '/',
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    return {
      message: 'Signin successful',
      userId: result.userId,
      role: result.role,
    };
  }
  @UseGuards(AuthGuard('jwt-refresh'))
  @Post('signout')
  async signout(@Req() req,@Res({passthrough:true}) res:Response){
         await this.authService.signout(req.user.userId)
         res.clearCookie('accesstoken',{path:'/'});
            res.clearCookie('refreshtoken', { path: '/' });
    return { message: 'Signout successful' };
  }
  @Post('verify')
  verifyOtp(@Body() dto:VerifyOtpDto)
  {
      return this.authService.verifyOtp(dto.userId,dto.otp)
  }
}