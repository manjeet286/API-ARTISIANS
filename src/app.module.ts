import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from './auth/auth.module';
import { MailModule } from './mail/mail.module';
import { DoctorsModule } from './doctors/doctor.module';
import { PatientsModule } from './patient/patient.module';
import { AppointmentsModule } from './appointments/appointments.module';
@Module({
  imports: [
     ConfigModule.forRoot({isGlobal:true}),
     TypeOrmModule.forRoot({
        type:'postgres',
        host:process.env.DB_HOST,
        port:Number(process.env.DB_PORT),
          username: process.env.DB_USERNAME,
      password: process.env.DB_PASSWORD,
      database: process.env.DB_NAME,
      autoLoadEntities: true,
      synchronize: true,
      logging:true ,
      // Only use SSL if we are NOT on localhost
  ssl: process.env.DB_HOST === 'localhost' ? false : { rejectUnauthorized: false },
      
      ssl: process.env.DB_HOST === 'localhost' ? false : { rejectUnauthorized: false },

     }),
     AuthModule ,
     MailModule,
     DoctorsModule,
     PatientsModule,
     AppointmentsModule
     



  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
