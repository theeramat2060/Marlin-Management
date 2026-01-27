import prisma from '../config/db';

export class AdminRepository {
  async findByUsername(username: string) {
    return prisma.admin.findUnique({
      where: { username },
    });
  }

  async findById(id: string) {
    return prisma.admin.findUnique({
      where: { id: Number(id) },
    });
  }

  async create(data: { username: string; password: string; name: string }) {
    return prisma.admin.create({
      data,
    });
  }
}
