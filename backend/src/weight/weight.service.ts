import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class WeightService {
  constructor(private prisma: PrismaService) {}

  // 🔹 Add new weight entry
  async addWeight(userId: string, weight: number, date: string) {
    return this.prisma.weightEntry.create({
      data: {
        userId,
        weight,
        date: new Date(date),
      },
    });
  }

  // 🔹 Get full weight history
  async getWeightHistory(userId: string) {
    return this.prisma.weightEntry.findMany({
      where: { userId },
      orderBy: { date: 'asc' },
    });
  }

  // 🔹 Get weight progress summary
  async getProgress(userId: string) {
    const entries = await this.prisma.weightEntry.findMany({
      where: { userId },
      orderBy: { date: 'asc' },
    });

    if (entries.length === 0) {
      return { message: 'No weight entries found' };
    }

    const startWeight = entries[0].weight;
    const currentWeight = entries[entries.length - 1].weight;
    const difference = currentWeight - startWeight;

    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    let status = 'Maintaining';

    if (user?.goalType === 'LOSS') {
      status = difference < 0 ? 'On Track' : 'Needs Attention';
    }

    if (user?.goalType === 'GAIN') {
      status = difference > 0 ? 'On Track' : 'Needs Attention';
    }

    return {
      startWeight,
      currentWeight,
      difference,
      goalType: user?.goalType,
      status,
    };
  }
}