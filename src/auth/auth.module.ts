import {Module} from '@nestjs/common'
import { AuthController } from './auth.controller'
import { AuthService } from './auth.service'
import { TypeOrmModule } from '@nestjs/typeorm'
import { User } from 'src/users/user.entity'
import { JwtModule } from '@nestjs/jwt'
import { VerificationToken } from './entities/verification-token.entity'
import { MailModule } from 'src/mail/mail.module'
import { JwtStrategy } from './jwt/jwt.strategy'
import { PassportModule } from '@nestjs/passport'
import { JwtRefreshStrategy } from './jwt/jwt-refresh.strategy'
import { ConfigService } from '@nestjs/config'
@Module({ 
      imports:[TypeOrmModule.forFeature([User,VerificationToken]),
          MailModule,
          PassportModule.register({defaultStrategy:'jwt'}),
         JwtModule.registerAsync({
            inject:[ConfigService],
            useFactory: (configService: ConfigService) => ({
               secret: configService.get<string>('JWT_SECRET') || 'dev_secret_key',
               signOptions: {expiresIn: '1d'}
            })
         }),
         
    
       
    
    ],
      controllers:[AuthController],
      providers:[AuthService,JwtStrategy,JwtRefreshStrategy]
})
export class AuthModule{}