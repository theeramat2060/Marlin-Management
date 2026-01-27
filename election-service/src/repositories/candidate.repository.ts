import prisma from '../config/db';

export class CandidateRepository {
  async findById(id: number) {
    return prisma.candidate.findUnique({
      where: { id },
      include: { party: true, constituency: true },
    });
  }

  async findByIdWithConstituency(id: number) {
    return prisma.candidate.findUnique({
      where: { id },
      include: { party: true, constituency: true },
    });
  }

  async create(data: any) {
    return prisma.candidate.create({
      data,
      include: { party: true },
    });
  }

  async findByConstituencyId(constituencyId: number) {
    return prisma.candidate.findMany({
      where: { constituencyId },
      include: { party: true },
      orderBy: { number: 'asc' },
    });
  }

  async list() {
    return prisma.candidate.findMany({
      include: { party: true, constituency: true },
      orderBy: { number: 'asc' },
    });
  }

  async update(id: number, data: any) {
    return prisma.candidate.update({
      where: { id },
      data,
      include: { party: true },
    });
  }

  async delete(id: number) {
    return prisma.candidate.delete({
      where: { id },
    });
  }
}
