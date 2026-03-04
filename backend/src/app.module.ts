import { Module } from '@nestjs/common';
import { UsersModule } from './users/users.module';
import { AuthModule } from './auth/auth.module';
import { FoodsModule } from './foods/foods.module';
import { MealsModule } from './meals/meals.module';
import { WeightModule } from './weight/weight.module';


@Module({
  imports: [
    UsersModule,
    AuthModule,
    FoodsModule,
    MealsModule,
    WeightModule,  // 👈 add this
  ],
})
export class AppModule {}