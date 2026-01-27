import prisma from '../config/db';

export class ConstituencyRepository {
  async findById(id: number) {
    return prisma.constituency.findUnique({
      where: { id },
    });
  }

  async create(province: string, districtNumber: number) {
    return prisma.constituency.create({
      data: { province, districtNumber },
    });
  }

  async list() {
    return prisma.constituency.findMany({
      orderBy: [{ province: 'asc' }, { districtNumber: 'asc' }],
    });
  }

  async updateClosedStatus(id: number, isClosed: boolean) {
    return prisma.constituency.update({
      where: { id },
      data: { isClosed },
    });
  }

  async getCandidatesWithVotes(constituencyId: number, includeCounts: boolean = false) {
    return prisma.candidate.findMany({
      where: { constituencyId },
      include: {
        party: true,
        ...(includeCounts && {
          _count: {
            select: { votes: true },
          },
        }),
      },
      orderBy: { number: 'asc' },
    });
  }

  async getClosedConstituencies() {
    return prisma.constituency.findMany({
      where: { isClosed: true },
      include: {
        candidates: {
          include: {
            party: true,
            _count: {
              select: { votes: true },
            },
          },
        },
      },
    });
  }
}
