import { Module } from '@nestjs/common';
import { RolesGuard } from '../../shared/guards/roles.guard.js';
import { VerificationController } from './verification.controller.js';
import { VerificationService } from './verification.service.js';

@Module({
  controllers: [VerificationController],
  providers: [VerificationService, RolesGuard],
  exports: [VerificationService],
})
export class VerificationModule {}
