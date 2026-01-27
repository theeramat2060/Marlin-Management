import prisma from '../config/db';
import { UserRole } from '../generated/prisma';

export class UserRepository {
  async findByNationalId(nationalId: string) {
    return prisma.user.findUnique({
      where: { nationalId },
    });
  }

  async findById(id: string) {
    return prisma.user.findUnique({
      where: { id },
      include: { constituency: true },
    });
  }

  async create(data: any) {
    return prisma.user.create({
      data,
      include: { constituency: true },
    });
  }

  async findByConstituencyId(constituencyId: number, role?: UserRole) {
    return prisma.user.findMany({
      where: {
        constituencyId,
        ...(role && { role }),
      },
    });
  }

  async list(skip: number = 0, take: number = 10) {
    return prisma.user.findMany({
      skip,
      take,
      include: { constituency: true },
      orderBy: { createdAt: 'desc' },
    });
  }

  async count() {
    return prisma.user.count();
  }
}
