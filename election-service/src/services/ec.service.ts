import { ConstituencyRepository } from '../repositories/constituency.repository';
import { CandidateRepository } from '../repositories/candidate.repository';
import { PartyRepository } from '../repositories/party.repository';

const constituencyRepo = new ConstituencyRepository();
const candidateRepo = new CandidateRepository();
const partyRepo = new PartyRepository();

export class ECService {
  async manageCandidates(constituencyId: number) {
    return candidateRepo.findByConstituencyId(constituencyId);
  }

  async getParties() {
    return partyRepo.list();
  }

  async getResults() {
    return constituencyRepo.getClosedConstituencies();
  }

  async uploadResults(data: any) {
    return data;
  }

  async closeConstituency(constituencyId: number) {
    return constituencyRepo.updateClosedStatus(constituencyId, true);
  }

  async openConstituency(constituencyId: number) {
    return constituencyRepo.updateClosedStatus(constituencyId, false);
  }
}
