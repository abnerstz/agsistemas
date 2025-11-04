import { Module } from '@nestjs/common';
import { PrismaModule } from './prisma/prisma.module';
import { IntentionsModule } from './modules/intentions/intentions.module';
import { InvitationsModule } from './modules/invitations/invitations.module';
import { MembersModule } from './modules/members/members.module';
import { ReferralsModule } from './modules/referrals/referrals.module';
import { MeetingsModule } from './modules/meetings/meetings.module';
import { AnnouncementsModule } from './modules/announcements/announcements.module';
import { FinancesModule } from './modules/finances/finances.module';
import { DashboardModule } from './modules/dashboard/dashboard.module';
import { AuthModule } from './modules/auth/auth.module';

@Module({
  imports: [
    PrismaModule,
    IntentionsModule,
    InvitationsModule,
    MembersModule,
    ReferralsModule,
    MeetingsModule,
    AnnouncementsModule,
    FinancesModule,
    DashboardModule,
    AuthModule,
  ],
  controllers: [],
  providers: [],
})
export class AppModule {}
