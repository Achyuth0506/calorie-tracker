import { IsEnum, IsDateString } from 'class-validator';

export enum MealType {
  BREAKFAST = 'BREAKFAST',
  LUNCH = 'LUNCH',
  DINNER = 'DINNER',
  SNACK = 'SNACK',
}

export class CreateMealDto {
  @IsDateString()
  date: string;

  @IsEnum(MealType)
  type: MealType;
}