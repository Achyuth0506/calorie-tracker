import {
  Injectable,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { ActivityLevel, GoalType, Gender } from '@prisma/client';
import * as bcrypt from 'bcrypt';

@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService) {}

  // 🔐 Create User
  async createUser(email: string, password: string) {
    const existingUser = await this.prisma.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      throw new ConflictException('Email already exists');
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const user = await this.prisma.user.create({
      data: {
        email,
        password: hashedPassword,
      },
    });

    const { password: _, ...safeUser } = user;
    return safeUser;
  }

  // ✅ Get FULL profile from DB
  async getProfile(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    const { password, ...safeUser } = user;
    return safeUser;
  }

  // 🔥 Update Profile + Calculate Calories
  async updateProfile(
    userId: string,
    age: number,
    gender: Gender,
    height: number,
    weight: number,
    activity: ActivityLevel,
    goalType: GoalType,
  ) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    const bmr = this.calculateBMR(age, gender, height, weight);
    const tdee = this.calculateTDEE(bmr, activity);
    const targetCalories = this.adjustForGoal(tdee, goalType);

    return this.prisma.user.update({
      where: { id: userId },
      data: {
        age,
        gender,
        height,
        weight,
        activity,
        goalType,
        targetCalories: Math.round(targetCalories),
      },
    });
  }

  // 🔢 BMR Formula
  private calculateBMR(
    age: number,
    gender: Gender,
    height: number,
    weight: number,
  ) {
    if (gender === 'MALE') {
      return 10 * weight + 6.25 * height - 5 * age + 5;
    } else {
      return 10 * weight + 6.25 * height - 5 * age - 161;
    }
  }

  // 🏃 Activity Multiplier
  private calculateTDEE(bmr: number, activity: ActivityLevel) {
    const multipliers: Record<ActivityLevel, number> = {
      SEDENTARY: 1.2,
      LIGHT: 1.375,
      MODERATE: 1.55,
      ACTIVE: 1.725,
      VERY_ACTIVE: 1.9,
    };

    return bmr * multipliers[activity];
  }

  // 🎯 Goal Adjustment
  private adjustForGoal(tdee: number, goalType: GoalType) {
    if (goalType === 'LOSS') return tdee - 500;
    if (goalType === 'GAIN') return tdee + 300;
    return tdee;
  }
}