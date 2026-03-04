import {
  Controller,
  Post,
  Body,
  UseGuards,
  Get,
} from '@nestjs/common';
import { FoodsService } from './foods.service';
import { CreateFoodDto } from './create-food.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('foods')
export class FoodsController {
  constructor(private foodsService: FoodsService) {}

  // 🔒 Only authenticated users can create food
  @UseGuards(JwtAuthGuard)
  @Post()
  async create(@Body() createFoodDto: CreateFoodDto) {
    return this.foodsService.create(createFoodDto);
  }

  // 🔒 Only authenticated users can view foods
  @UseGuards(JwtAuthGuard)
  @Get()
  async findAll() {
    return this.foodsService.findAll();
  }
}