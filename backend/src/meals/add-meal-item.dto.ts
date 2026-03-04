import { IsString, IsNumber } from 'class-validator';

export class AddMealItemDto {
  @IsString()
  foodId: string;

  @IsNumber()
  quantity: number;
}