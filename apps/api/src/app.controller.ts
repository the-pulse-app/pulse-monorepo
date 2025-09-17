import { Controller, Get, Post, Body } from '@nestjs/common';
import { AppService } from './app.service';
import { IsEmail, IsNotEmpty } from 'class-validator';

class SubscribeToWaitlistDto {
  @IsEmail()
  @IsNotEmpty()
  email: string;
}

@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Get('health')
  getStatus(): { date: Date; status: string } {
    return this.appService.getStatus();
  }

  @Post('waitlist/subscribe')
  subscribeToWaitlist(@Body() body: SubscribeToWaitlistDto) {
    return this.appService.subscribeToWaitlist(body.email);
  }
}
