import prisma from '../config/db';

export class VoteRepository {
  async findByUserId(userId: string) {
    return prisma.vote.findUnique({
      where: { userId },
      include: {
        candidate: {
          include: { party: true },
        },
      },
    });
  }

  async upsert(userId: string, candidateId: number) {
    return prisma.vote.upsert({
      where: { userId },
      update: { candidateId },
      create: { userId, candidateId },
      include: {
        candidate: {
          include: { party: true },
        },
      },
    });
  }

  async delete(userId: string) {
    return prisma.vote.delete({
      where: { userId },
    });
  }

  async findByConstituencyId(constituencyId: number) {
    return prisma.vote.findMany({
      where: {
        candidate: {
          constituencyId,
        },
      },
      include: { candidate: true },
    });
  }
}

