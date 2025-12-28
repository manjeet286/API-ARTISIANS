
import { PassportStrategy } from '@nestjs/passport';
import { Strategy, ExtractJwt } from 'passport-jwt';
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { Request } from 'express';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class JwtRefreshStrategy extends PassportStrategy(
  Strategy,
  'jwt-refresh',
) {
  constructor(configService:ConfigService) {
    super({
      jwtFromRequest: ExtractJwt.fromExtractors([
        (req: Request) =>{ 
            console.log('REFRESH COOKIE:', req?.cookies?.refreshtoken);

            return req.cookies?.refreshtoken}
      ]),
      secretOrKey: configService.get<string>('JWT_SECRET')|| 'dev_secret_key',
      passReqToCallback:true
    });
  }



  async validate(req:Request,payload: any) {
     console.log('REFRESH PAYLOAD:', payload);
    return { userId: payload.sub };
  }
}
