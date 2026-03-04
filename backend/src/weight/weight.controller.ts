import {
  Controller,
  Post,
  Body,
  UseGuards,
  Get,
  Req,
} from '@nestjs/common';
import { WeightService } from './weight.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('weight')
export class WeightController {
  constructor(private weightService: WeightService) {}

  // 🔒 Log weight
  @UseGuards(JwtAuthGuard)
  @Post()
  async addWeight(@Req() req: any, @Body() body: any) {
    return this.weightService.addWeight(
      req.user.userId,
      body.weight,
      body.date,
    );
  }

  // 🔒 Get weight history
  @UseGuards(JwtAuthGuard)
  @Get('history')
  async getHistory(@Req() req: any) {
    return this.weightService.getWeightHistory(req.user.userId);
  }

  // 🔒 Get progress summary
  @UseGuards(JwtAuthGuard)
  @Get('progress')
  async getProgress(@Req() req: any) {
    return this.weightService.getProgress(req.user.userId);
  }
}