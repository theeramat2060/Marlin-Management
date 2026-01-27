import { UserRepository } from '../repositories/user.repository';
import { ConstituencyRepository } from '../repositories/constituency.repository';
import { AppError } from '../utils/appError';

const userRepo = new UserRepository();
const constituencyRepo = new ConstituencyRepository();

export class AdminService {
  async listUsers(skip: number = 0, take: number = 10) {
    const users = await userRepo.list(skip, take);
    const totalCount = await userRepo.count();
    return {
      users,
      total: totalCount,
      page: Math.floor(skip / take) + 1,
      pages: Math.ceil(totalCount / take),
    };
  }

  async getConstituencies() {
    return constituencyRepo.list();
  }

  async closeConstituency(constituencyId: number) {
    const constituency = await constituencyRepo.findById(constituencyId);

    if (!constituency) {
      throw new AppError('Constituency not found', 404);
    }

    return constituencyRepo.updateClosedStatus(constituencyId, true);
  }

  async openConstituency(constituencyId: number) {
    const constituency = await constituencyRepo.findById(constituencyId);

    if (!constituency) {
      throw new AppError('Constituency not found', 404);
    }

    return constituencyRepo.updateClosedStatus(constituencyId, false);
  }

  async getConstituencyResults(constituencyId: number) {
    const constituency = await constituencyRepo.findById(constituencyId);

    if (!constituency) {
      throw new AppError('Constituency not found', 404);
    }

    const candidates = await constituencyRepo.getCandidatesWithVotes(constituencyId, true);
    return {
      constituency,
      candidates,
    };
  }
}
