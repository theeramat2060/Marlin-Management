"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const prisma_1 = require("../src/generated/prisma");
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const prisma = new prisma_1.PrismaClient();
async function main() {
    console.log('Starting seed...');
    // Create default admin
    const hashedPassword = await bcryptjs_1.default.hash('1234', 10);
    const admin = await prisma.admin.upsert({
        where: { username: 'admin' },
        update: {},
        create: {
            username: 'admin',
            password: hashedPassword,
        },
    });
    console.log('Created admin:', admin.username);
    // Create some sample constituencies
    const constituencies = [
        { province: 'Bangkok', districtNumber: 1 },
        { province: 'Bangkok', districtNumber: 2 },
        { province: 'Chiang Mai', districtNumber: 1 },
    ];
    for (const c of constituencies) {
        const constituency = await prisma.constituency.upsert({
            where: { province_districtNumber: { province: c.province, districtNumber: c.districtNumber } },
            update: {},
            create: c,
        });
        console.log('Created constituency:', `${constituency.province} District ${constituency.districtNumber}`);
    }
    console.log('Seed completed!');
}
main()
    .catch((e) => {
    console.error('Seed error:', e);
    process.exit(1);
})
    .finally(async () => {
    await prisma.$disconnect();
});
