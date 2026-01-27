import prisma from '../config/db';

export class PartyRepository {
  async findById(id: number) {
    return prisma.party.findUnique({
      where: { id },
    });
  }

  async create(name: string, logoUrl: string, policy: string) {
    return prisma.party.create({
      data: { name, logoUrl, policy },
    });
  }

  async list() {
    return prisma.party.findMany({
      orderBy: { name: 'asc' },
    });
  }

  async findByName(name: string) {
    return prisma.party.findUnique({
      where: { name },
    });
  }
}
