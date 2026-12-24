import { Module } from '@nestjs/common';
import {
  SupportController,
  SuperAdminSupportController,
} from './support.controller';
import { SupportService } from './support.service';
import { GithubIssuesService } from './github-issues.service';
import { EmailModule } from '../email/email.module';
import { SuperAdminGuard } from '../superadmin/superadmin-session.guard';

@Module({
  imports: [EmailModule],
  controllers: [SupportController, SuperAdminSupportController],
  providers: [SupportService, GithubIssuesService, SuperAdminGuard],
})
export class SupportModule {}
