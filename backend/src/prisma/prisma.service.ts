import { Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
  async onModuleInit() {
    await this.$connect();
    console.log('✅ Database connected');
  }

  async onModuleDestroy() {
    await this.$disconnect();
    console.log('❌ Database disconnected');
  }

  async cleanDatabase() {
    if (process.env.NODE_ENV === 'production') {
      throw new Error('Cannot clean database in production!');
    }

    // Delete in reverse order of dependencies
    await this.$transaction([
      this.payment.deleteMany(),
      this.subscription.deleteMany(),
      this.thankYou.deleteMany(),
      this.announcement.deleteMany(),
      this.oneOnOne.deleteMany(),
      this.attendance.deleteMany(),
      this.meeting.deleteMany(),
      this.referral.deleteMany(),
      this.user.deleteMany(),
      this.member.deleteMany(),
      this.invitation.deleteMany(),
      this.intention.deleteMany(),
    ]);
  }
}
