import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { ApiCookieAuth, ApiTags } from '@nestjs/swagger';
import {
  CurrentUser,
  type AuthUserPayload,
} from '../../shared/decorators/current-user.decorator.js';
import { Roles } from '../../shared/decorators/roles.decorator.js';
import { RolesGuard } from '../../shared/guards/roles.guard.js';
import { ReviewVerificationDto } from './dto/review-verification.dto.js';
import { SubmitVerificationDto } from './dto/submit-verification.dto.js';
import { VerificationService } from './verification.service.js';

@ApiTags('Verification')
@ApiCookieAuth('cropfind_access')
@Controller('verification')
export class VerificationController {
  constructor(private readonly verificationService: VerificationService) {}

  @Post('documents')
  async submitDocuments(
    @CurrentUser() user: AuthUserPayload,
    @Body() dto: SubmitVerificationDto,
  ) {
    const submission = await this.verificationService.submitDocuments(
      user.sub,
      dto,
    );
    return { submission };
  }

  @Get('status')
  async getStatus(@CurrentUser() user: AuthUserPayload) {
    return this.verificationService.getStatus(user.sub);
  }

  @UseGuards(RolesGuard)
  @Roles('ADMIN')
  @Patch(':id/review')
  async review(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: ReviewVerificationDto,
  ) {
    const submission = await this.verificationService.reviewSubmission(id, dto);
    return { submission };
  }
}
