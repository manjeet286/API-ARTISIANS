// src/mail/mail.service.ts
import * as nodemailer from 'nodemailer';
import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class MailService {
  private transporter: nodemailer.Transporter;

  constructor(private configService: ConfigService) {
    this.transporter = nodemailer.createTransport({
      host: this.configService.get<string>('SMTP_HOST'),
      port: this.configService.get<number>('SMTP_PORT'),
      secure: false, // true for 465, false for other ports
      auth: {
        user: this.configService.get<string>('SMTP_USER'),
        pass: this.configService.get<string>('SMTP_PASS'),
      },
    });
  }

  async sendOtp(email: string, otp: string) {
    try {
      await this.transporter.sendMail({
        from: `"API Artisans" <${this.configService.get('SMTP_USER')}>`,
        to: email,
        subject: 'Verify your account',
        text: `Your verification OTP is ${otp}. It expires in 10 minutes.`,
        html: `<b>Your verification OTP is ${otp}</b>. It expires in 10 minutes.`,
      });
    } catch (error) {
      console.error('Email send failed:', error);
    }
  }
}