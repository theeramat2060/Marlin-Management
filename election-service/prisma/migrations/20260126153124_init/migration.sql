/*
  Warnings:

  - The primary key for the `Admin` table will be changed. If it partially fails, the table could be left without primary key constraint.
  - You are about to drop the column `national_id` on the `Admin` table. All the data in the column will be lost.
  - The primary key for the `Candidate` table will be changed. If it partially fails, the table could be left without primary key constraint.
  - You are about to drop the column `candidate_id` on the `Candidate` table. All the data in the column will be lost.
  - You are about to drop the column `candidate_number` on the `Candidate` table. All the data in the column will be lost.
  - You are about to drop the column `electoral_district` on the `Candidate` table. All the data in the column will be lost.
  - You are about to drop the column `first_name` on the `Candidate` table. All the data in the column will be lost.
  - You are about to drop the column `last_name` on the `Candidate` table. All the data in the column will be lost.
  - You are about to drop the column `party_id` on the `Candidate` table. All the data in the column will be lost.
  - You are about to drop the column `personal_policy` on the `Candidate` table. All the data in the column will be lost.
  - You are about to drop the column `photo_image` on the `Candidate` table. All the data in the column will be lost.
  - The primary key for the `User` table will be changed. If it partially fails, the table could be left without primary key constraint.
  - You are about to drop the column `electoral_district` on the `User` table. All the data in the column will be lost.
  - You are about to drop the column `first_name` on the `User` table. All the data in the column will be lost.
  - You are about to drop the column `last_name` on the `User` table. All the data in the column will be lost.
  - You are about to drop the column `national_id` on the `User` table. All the data in the column will be lost.
  - You are about to drop the column `user_type` on the `User` table. All the data in the column will be lost.
  - The primary key for the `Vote` table will be changed. If it partially fails, the table could be left without primary key constraint.
  - You are about to drop the column `candidate_id` on the `Vote` table. All the data in the column will be lost.
  - You are about to drop the column `electoral_district` on the `Vote` table. All the data in the column will be lost.
  - You are about to drop the column `last_modified` on the `Vote` table. All the data in the column will be lost.
  - You are about to drop the column `vote_id` on the `Vote` table. All the data in the column will be lost.
  - You are about to drop the column `vote_timestamp` on the `Vote` table. All the data in the column will be lost.
  - You are about to drop the column `voter_id` on the `Vote` table. All the data in the column will be lost.
  - You are about to drop the `CandidateResult` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `Ect` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `ElectionResult` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `ElectoralDistrict` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `PartySummary` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `PoliticalParty` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `Voter` table. If the table is not empty, all the data it contains will be lost.
  - A unique constraint covering the columns `[username]` on the table `Admin` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[constituencyId,number]` on the table `Candidate` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[nationalId]` on the table `User` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[userId]` on the table `Vote` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `password` to the `Admin` table without a default value. This is not possible if the table is not empty.
  - Added the required column `username` to the `Admin` table without a default value. This is not possible if the table is not empty.
  - Added the required column `constituencyId` to the `Candidate` table without a default value. This is not possible if the table is not empty.
  - Added the required column `firstName` to the `Candidate` table without a default value. This is not possible if the table is not empty.
  - Added the required column `imageUrl` to the `Candidate` table without a default value. This is not possible if the table is not empty.
  - Added the required column `lastName` to the `Candidate` table without a default value. This is not possible if the table is not empty.
  - Added the required column `number` to the `Candidate` table without a default value. This is not possible if the table is not empty.
  - Added the required column `partyId` to the `Candidate` table without a default value. This is not possible if the table is not empty.
  - Added the required column `title` to the `Candidate` table without a default value. This is not possible if the table is not empty.
  - Added the required column `constituencyId` to the `User` table without a default value. This is not possible if the table is not empty.
  - Added the required column `firstName` to the `User` table without a default value. This is not possible if the table is not empty.
  - The required column `id` was added to the `User` table with a prisma-level default value. This is not possible if the table is not empty. Please add this column as optional, then populate it before making it required.
  - Added the required column `lastName` to the `User` table without a default value. This is not possible if the table is not empty.
  - Added the required column `nationalId` to the `User` table without a default value. This is not possible if the table is not empty.
  - Added the required column `password` to the `User` table without a default value. This is not possible if the table is not empty.
  - Added the required column `title` to the `User` table without a default value. This is not possible if the table is not empty.
  - Added the required column `candidateId` to the `Vote` table without a default value. This is not possible if the table is not empty.
  - The required column `id` was added to the `Vote` table with a prisma-level default value. This is not possible if the table is not empty. Please add this column as optional, then populate it before making it required.
  - Added the required column `updatedAt` to the `Vote` table without a default value. This is not possible if the table is not empty.
  - Added the required column `userId` to the `Vote` table without a default value. This is not possible if the table is not empty.

*/
-- CreateEnum
CREATE TYPE "UserRole" AS ENUM ('VOTER', 'EC');

-- DropForeignKey
ALTER TABLE "Admin" DROP CONSTRAINT "Admin_national_id_fkey";

-- DropForeignKey
ALTER TABLE "Candidate" DROP CONSTRAINT "Candidate_electoral_district_fkey";

-- DropForeignKey
ALTER TABLE "Candidate" DROP CONSTRAINT "Candidate_party_id_fkey";

-- DropForeignKey
ALTER TABLE "CandidateResult" DROP CONSTRAINT "CandidateResult_candidate_id_fkey";

-- DropForeignKey
ALTER TABLE "CandidateResult" DROP CONSTRAINT "CandidateResult_party_summary_id_fkey";

-- DropForeignKey
ALTER TABLE "Ect" DROP CONSTRAINT "Ect_national_id_fkey";

-- DropForeignKey
ALTER TABLE "ElectionResult" DROP CONSTRAINT "ElectionResult_electoral_district_fkey";

-- DropForeignKey
ALTER TABLE "PartySummary" DROP CONSTRAINT "PartySummary_election_result_id_fkey";

-- DropForeignKey
ALTER TABLE "PartySummary" DROP CONSTRAINT "PartySummary_party_id_fkey";

-- DropForeignKey
ALTER TABLE "User" DROP CONSTRAINT "User_electoral_district_fkey";

-- DropForeignKey
ALTER TABLE "Vote" DROP CONSTRAINT "Vote_candidate_id_fkey";

-- DropForeignKey
ALTER TABLE "Vote" DROP CONSTRAINT "Vote_electoral_district_fkey";

-- DropForeignKey
ALTER TABLE "Vote" DROP CONSTRAINT "Vote_voter_id_fkey";

-- DropForeignKey
ALTER TABLE "Voter" DROP CONSTRAINT "Voter_national_id_fkey";

-- AlterTable
ALTER TABLE "Admin" DROP CONSTRAINT "Admin_pkey",
DROP COLUMN "national_id",
ADD COLUMN     "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "id" SERIAL NOT NULL,
ADD COLUMN     "password" TEXT NOT NULL,
ADD COLUMN     "username" TEXT NOT NULL,
ADD CONSTRAINT "Admin_pkey" PRIMARY KEY ("id");

-- AlterTable
ALTER TABLE "Candidate" DROP CONSTRAINT "Candidate_pkey",
DROP COLUMN "candidate_id",
DROP COLUMN "candidate_number",
DROP COLUMN "electoral_district",
DROP COLUMN "first_name",
DROP COLUMN "last_name",
DROP COLUMN "party_id",
DROP COLUMN "personal_policy",
DROP COLUMN "photo_image",
ADD COLUMN     "constituencyId" INTEGER NOT NULL,
ADD COLUMN     "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "firstName" TEXT NOT NULL,
ADD COLUMN     "id" SERIAL NOT NULL,
ADD COLUMN     "imageUrl" TEXT NOT NULL,
ADD COLUMN     "lastName" TEXT NOT NULL,
ADD COLUMN     "number" INTEGER NOT NULL,
ADD COLUMN     "partyId" INTEGER NOT NULL,
ADD COLUMN     "title" TEXT NOT NULL,
ADD CONSTRAINT "Candidate_pkey" PRIMARY KEY ("id");

-- AlterTable
ALTER TABLE "User" DROP CONSTRAINT "User_pkey",
DROP COLUMN "electoral_district",
DROP COLUMN "first_name",
DROP COLUMN "last_name",
DROP COLUMN "national_id",
DROP COLUMN "user_type",
ADD COLUMN     "constituencyId" INTEGER NOT NULL,
ADD COLUMN     "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "firstName" TEXT NOT NULL,
ADD COLUMN     "id" TEXT NOT NULL,
ADD COLUMN     "lastName" TEXT NOT NULL,
ADD COLUMN     "nationalId" TEXT NOT NULL,
ADD COLUMN     "password" TEXT NOT NULL,
ADD COLUMN     "role" "UserRole" NOT NULL DEFAULT 'VOTER',
ADD COLUMN     "title" TEXT NOT NULL,
ADD CONSTRAINT "User_pkey" PRIMARY KEY ("id");

-- AlterTable
ALTER TABLE "Vote" DROP CONSTRAINT "Vote_pkey",
DROP COLUMN "candidate_id",
DROP COLUMN "electoral_district",
DROP COLUMN "last_modified",
DROP COLUMN "vote_id",
DROP COLUMN "vote_timestamp",
DROP COLUMN "voter_id",
ADD COLUMN     "candidateId" INTEGER NOT NULL,
ADD COLUMN     "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "id" TEXT NOT NULL,
ADD COLUMN     "updatedAt" TIMESTAMP(3) NOT NULL,
ADD COLUMN     "userId" TEXT NOT NULL,
ADD CONSTRAINT "Vote_pkey" PRIMARY KEY ("id");

-- DropTable
DROP TABLE "CandidateResult";

-- DropTable
DROP TABLE "Ect";

-- DropTable
DROP TABLE "ElectionResult";

-- DropTable
DROP TABLE "ElectoralDistrict";

-- DropTable
DROP TABLE "PartySummary";

-- DropTable
DROP TABLE "PoliticalParty";

-- DropTable
DROP TABLE "Voter";

-- CreateTable
CREATE TABLE "Constituency" (
    "id" SERIAL NOT NULL,
    "province" TEXT NOT NULL,
    "districtNumber" INTEGER NOT NULL,
    "isClosed" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "Constituency_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Party" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "logoUrl" TEXT NOT NULL,
    "policy" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Party_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Constituency_province_districtNumber_key" ON "Constituency"("province", "districtNumber");

-- CreateIndex
CREATE UNIQUE INDEX "Party_name_key" ON "Party"("name");

-- CreateIndex
CREATE UNIQUE INDEX "Admin_username_key" ON "Admin"("username");

-- CreateIndex
CREATE UNIQUE INDEX "Candidate_constituencyId_number_key" ON "Candidate"("constituencyId", "number");

-- CreateIndex
CREATE UNIQUE INDEX "User_nationalId_key" ON "User"("nationalId");

-- CreateIndex
CREATE UNIQUE INDEX "Vote_userId_key" ON "Vote"("userId");

-- AddForeignKey
ALTER TABLE "User" ADD CONSTRAINT "User_constituencyId_fkey" FOREIGN KEY ("constituencyId") REFERENCES "Constituency"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Candidate" ADD CONSTRAINT "Candidate_partyId_fkey" FOREIGN KEY ("partyId") REFERENCES "Party"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Candidate" ADD CONSTRAINT "Candidate_constituencyId_fkey" FOREIGN KEY ("constituencyId") REFERENCES "Constituency"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Vote" ADD CONSTRAINT "Vote_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Vote" ADD CONSTRAINT "Vote_candidateId_fkey" FOREIGN KEY ("candidateId") REFERENCES "Candidate"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
