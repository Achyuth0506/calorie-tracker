import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateMealDto } from './create-meal.dto';

@Injectable()
export class MealsService {
  constructor(private prisma: PrismaService) {}

  // ✅ Create meal
  async create(userId: string, createMealDto: CreateMealDto) {
    const mealDate = new Date(createMealDto.date);
    mealDate.setHours(0, 0, 0, 0);

    return this.prisma.meal.create({
      data: {
        userId,
        date: mealDate,
        type: createMealDto.type,
      },
    });
  }

  // ✅ Add food to meal
  async addMealItem(
    userId: string,
    mealId: string,
    foodId: string,
    quantity: number,
  ) {
    const meal = await this.prisma.meal.findUnique({
      where: { id: mealId },
    });

    if (!meal) {
      throw new NotFoundException('Meal not found');
    }

    if (meal.userId !== userId) {
      throw new ForbiddenException('Not authorized');
    }

    const food = await this.prisma.food.findUnique({
      where: { id: foodId },
    });

    if (!food) {
      throw new NotFoundException('Food not found');
    }

    return this.prisma.mealItem.create({
      data: {
        mealId,
        foodId,
        quantity,
      },
    });
  }

  // ✅ Get meals with totals
  async findUserMeals(userId: string) {
    const meals = await this.prisma.meal.findMany({
      where: { userId },
      include: {
        items: {
          include: { food: true },
        },
      },
      orderBy: {
        date: 'desc',
      },
    });

    return meals.map((meal) => {
      const totals = meal.items.reduce(
        (acc, item) => {
          acc.calories += item.food.calories * item.quantity;
          acc.protein += item.food.protein * item.quantity;
          acc.carbs += item.food.carbs * item.quantity;
          acc.fat += item.food.fat * item.quantity;
          return acc;
        },
        { calories: 0, protein: 0, carbs: 0, fat: 0 },
      );

      return {
        ...meal,
        totals,
      };
    });
  }

  // ✅ Ultra Fast Daily Summary
  async getDailySummary(userId: string, date: string) {
    const startOfDay = new Date(date);
    startOfDay.setHours(0, 0, 0, 0);

    const endOfDay = new Date(date);
    endOfDay.setHours(23, 59, 59, 999);

    const result = await this.prisma.$queryRaw<
      {
        calories: number;
        protein: number;
        carbs: number;
        fat: number;
      }[]
    >`
      SELECT
        COALESCE(SUM(f.calories * mi.quantity),0) AS calories,
        COALESCE(SUM(f.protein * mi.quantity),0) AS protein,
        COALESCE(SUM(f.carbs * mi.quantity),0) AS carbs,
        COALESCE(SUM(f.fat * mi.quantity),0) AS fat
      FROM "MealItem" mi
      JOIN "Meal" m ON mi."mealId" = m.id
      JOIN "Food" f ON mi."foodId" = f.id
      WHERE m."userId" = ${userId}
      AND m.date >= ${startOfDay}
      AND m.date <= ${endOfDay}
    `;

    const totals = result[0] || {
      calories: 0,
      protein: 0,
      carbs: 0,
      fat: 0,
    };

    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { targetCalories: true },
    });

    const targetCalories = user?.targetCalories ?? 0;

    return {
      date,
      totals,
      targetCalories,
      remainingCalories: targetCalories - totals.calories,
    };
  }
}