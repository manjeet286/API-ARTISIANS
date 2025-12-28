import { ExtractJwt, Strategy } from 'passport-jwt';
import { PassportStrategy } from '@nestjs/passport';
import { Injectable } from '@nestjs/common';
import type {Request} from "express"
@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy,'jwt') {
  constructor() {
    super({
      jwtFromRequest: ExtractJwt.fromExtractors([
        (req: Request) => {
          let token = null;
          console.log(req.cookies)
          if (req && req.cookies) {
            token = req.cookies['accesstoken'];
          }
          return token;
        },

      ]),
      ignoreExpiration: false,
      secretOrKey: process.env.JWT_SECRET || 'dev_secret_key',
    });
  }
async validate(payload: any) {
  // payload.sub is what you signed in the signin method
  // We return it as userId so req.user.userId works in the controller
  return { userId: payload.sub, role: payload.role };
}
}







