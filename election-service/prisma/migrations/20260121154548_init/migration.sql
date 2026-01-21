-- CreateTable
CREATE TABLE "Admin" (
    "national_id" TEXT NOT NULL,

    CONSTRAINT "Admin_pkey" PRIMARY KEY ("national_id")
);

-- CreateTable
CREATE TABLE "Ect" (
    "national_id" TEXT NOT NULL,

    CONSTRAINT "Ect_pkey" PRIMARY KEY ("national_id")
);

-- CreateTable
CREATE TABLE "User" (
    "national_id" VARCHAR(13) NOT NULL,
    "first_name" TEXT NOT NULL,
    "last_name" TEXT NOT NULL,
    "address" TEXT NOT NULL,
    "user_type" TEXT NOT NULL,
    "electoral_district" TEXT NOT NULL,

    CONSTRAINT "User_pkey" PRIMARY KEY ("national_id")
);

-- CreateTable
CREATE TABLE "Voter" (
    "national_id" TEXT NOT NULL,
    "has_voted" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "Voter_pkey" PRIMARY KEY ("national_id")
);

-- CreateTable
CREATE TABLE "ElectoralDistrict" (
    "district_id" TEXT NOT NULL,
    "province" TEXT NOT NULL,
    "district_number" INTEGER NOT NULL,
    "ballot_closed" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "ElectoralDistrict_pkey" PRIMARY KEY ("district_id")
);

-- CreateTable
CREATE TABLE "PoliticalParty" (
    "party_id" TEXT NOT NULL,
    "party_name" TEXT NOT NULL,
    "logo_image" TEXT NOT NULL,
    "party_policy" TEXT NOT NULL,

    CONSTRAINT "PoliticalParty_pkey" PRIMARY KEY ("party_id")
);

-- CreateTable
CREATE TABLE "Candidate" (
    "candidate_id" TEXT NOT NULL,
    "candidate_number" INTEGER NOT NULL,
    "first_name" TEXT NOT NULL,
    "last_name" TEXT NOT NULL,
    "photo_image" TEXT NOT NULL,
    "personal_policy" TEXT NOT NULL,
    "party_id" TEXT NOT NULL,
    "electoral_district" TEXT NOT NULL,

    CONSTRAINT "Candidate_pkey" PRIMARY KEY ("candidate_id")
);

-- CreateTable
CREATE TABLE "Vote" (
    "vote_id" TEXT NOT NULL,
    "voter_id" TEXT NOT NULL,
    "candidate_id" TEXT NOT NULL,
    "electoral_district" TEXT NOT NULL,
    "vote_timestamp" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "last_modified" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Vote_pkey" PRIMARY KEY ("vote_id")
);

-- CreateTable
CREATE TABLE "ElectionResult" (
    "result_id" TEXT NOT NULL,
    "electoral_district" TEXT NOT NULL,
    "closed_timestamp" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ElectionResult_pkey" PRIMARY KEY ("result_id")
);

-- CreateTable
CREATE TABLE "PartySummary" (
    "summary_id" TEXT NOT NULL,
    "party_id" TEXT NOT NULL,
    "total_seats_won" INTEGER NOT NULL,
    "last_calculated" TIMESTAMP(3) NOT NULL,
    "election_result_id" TEXT NOT NULL,

    CONSTRAINT "PartySummary_pkey" PRIMARY KEY ("summary_id")
);

-- CreateTable
CREATE TABLE "CandidateResult" (
    "result_id" TEXT NOT NULL,
    "candidate_id" TEXT NOT NULL,
    "vote_count" INTEGER NOT NULL,
    "party_summary_id" TEXT NOT NULL,

    CONSTRAINT "CandidateResult_pkey" PRIMARY KEY ("result_id")
);

-- AddForeignKey
ALTER TABLE "Admin" ADD CONSTRAINT "Admin_national_id_fkey" FOREIGN KEY ("national_id") REFERENCES "User"("national_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Ect" ADD CONSTRAINT "Ect_national_id_fkey" FOREIGN KEY ("national_id") REFERENCES "User"("national_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "User" ADD CONSTRAINT "User_electoral_district_fkey" FOREIGN KEY ("electoral_district") REFERENCES "ElectoralDistrict"("district_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Voter" ADD CONSTRAINT "Voter_national_id_fkey" FOREIGN KEY ("national_id") REFERENCES "User"("national_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Candidate" ADD CONSTRAINT "Candidate_party_id_fkey" FOREIGN KEY ("party_id") REFERENCES "PoliticalParty"("party_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Candidate" ADD CONSTRAINT "Candidate_electoral_district_fkey" FOREIGN KEY ("electoral_district") REFERENCES "ElectoralDistrict"("district_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Vote" ADD CONSTRAINT "Vote_voter_id_fkey" FOREIGN KEY ("voter_id") REFERENCES "User"("national_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Vote" ADD CONSTRAINT "Vote_candidate_id_fkey" FOREIGN KEY ("candidate_id") REFERENCES "Candidate"("candidate_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Vote" ADD CONSTRAINT "Vote_electoral_district_fkey" FOREIGN KEY ("electoral_district") REFERENCES "ElectoralDistrict"("district_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ElectionResult" ADD CONSTRAINT "ElectionResult_electoral_district_fkey" FOREIGN KEY ("electoral_district") REFERENCES "ElectoralDistrict"("district_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PartySummary" ADD CONSTRAINT "PartySummary_election_result_id_fkey" FOREIGN KEY ("election_result_id") REFERENCES "ElectionResult"("result_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PartySummary" ADD CONSTRAINT "PartySummary_party_id_fkey" FOREIGN KEY ("party_id") REFERENCES "PoliticalParty"("party_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CandidateResult" ADD CONSTRAINT "CandidateResult_party_summary_id_fkey" FOREIGN KEY ("party_summary_id") REFERENCES "PartySummary"("summary_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CandidateResult" ADD CONSTRAINT "CandidateResult_candidate_id_fkey" FOREIGN KEY ("candidate_id") REFERENCES "Candidate"("candidate_id") ON DELETE RESTRICT ON UPDATE CASCADE;
