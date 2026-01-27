import { ConstituencyRepository } from '../repositories/constituency.repository';
import { CandidateRepository } from '../repositories/candidate.repository';

const constituencyRepo = new ConstituencyRepository();
const candidateRepo = new CandidateRepository();

export class PublicService {
  async getConstituencies() {
    return constituencyRepo.list();
  }

  async getCandidates(constituencyId: number) {
    return candidateRepo.findByConstituencyId(constituencyId);
  }

  async getResults() {
    return constituencyRepo.getClosedConstituencies();
  }
}
