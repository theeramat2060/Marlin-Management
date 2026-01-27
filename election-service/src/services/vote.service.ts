import { VoteRepository } from '../repositories/vote.repository';
import { CandidateRepository } from '../repositories/candidate.repository';
import { AppError } from '../utils/appError';

const voteRepo = new VoteRepository();
const candidateRepo = new CandidateRepository();

export class VoteService {
  async castVote(userId: string, candidateId: number, userConstituencyId: number) {
    const candidate = await candidateRepo.findByIdWithConstituency(candidateId);

    if (!candidate) {
      throw new AppError('Candidate not found', 404);
    }

    if (candidate.constituencyId !== userConstituencyId) {
      throw new AppError('You can only vote for candidates in your constituency', 403);
    }

    if ((candidate as any).constituency?.isClosed) {
      throw new AppError('Voting is closed in this constituency', 403);
    }

    const vote = await voteRepo.upsert(userId, candidateId);
    return vote;
  }

  async getUserVote(userId: string) {
    return voteRepo.findByUserId(userId);
  }

  async removeVote(userId: string, userConstituencyId: number) {
    const vote = await voteRepo.findByUserId(userId);

    if (!vote) {
      throw new AppError('No vote to remove', 404);
    }

    const candidateConstituency = (vote.candidate as any).constituency;
    if (candidateConstituency?.isClosed) {
      throw new AppError('Voting is closed in this constituency', 403);
    }

    return voteRepo.delete(userId);
  }
}
