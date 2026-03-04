import {
  Controller,
  Post,
  Body,
  UseGuards,
  Get,
  Req,
  Param,
  Query,
} from '@nestjs/common';
import { MealsService } from './meals.service';
import { CreateMealDto } from './create-meal.dto';
import { AddMealItemDto } from './add-meal-item.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('meals')
export class MealsController {
  constructor(private mealsService: MealsService) {}

  @UseGuards(JwtAuthGuard)
  @Post()
  async create(@Req() req: any, @Body() createMealDto: CreateMealDto) {
    return this.mealsService.create(req.user.userId, createMealDto);
  }

  @UseGuards(JwtAuthGuard)
  @Get()
  async getMyMeals(@Req() req: any) {
    return this.mealsService.findUserMeals(req.user.userId);
  }

  @UseGuards(JwtAuthGuard)
  @Post(':mealId/items')
  async addMealItem(
    @Req() req: any,
    @Param('mealId') mealId: string,
    @Body() body: AddMealItemDto,
  ) {
    return this.mealsService.addMealItem(
      req.user.userId,
      mealId,
      body.foodId,
      body.quantity,
    );
  }

  @UseGuards(JwtAuthGuard)
  @Get('summary')
  async getDailySummary(
    @Req() req: any,
    @Query('date') date: string,
  ) {
    return this.mealsService.getDailySummary(
      req.user.userId,
      date,
    );
  }
}