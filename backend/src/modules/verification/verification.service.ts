import { Injectable, NotFoundException } from '@nestjs/common';
import type { Prisma } from '@prisma/client';
import { PrismaService } from '../../shared/prisma/prisma.service.js';
import type { ReviewVerificationDto } from './dto/review-verification.dto.js';
import type { SubmitVerificationDto } from './dto/submit-verification.dto.js';

@Injectable()
export class VerificationService {
  constructor(private readonly prisma: PrismaService) {}

  async submitDocuments(userId: number, dto: SubmitVerificationDto) {
    const docsPayload = dto.docs.map((doc) => ({
      name: doc.name,
      type: doc.type,
      fileName: doc.fileName,
      ...(doc.url ? { url: doc.url } : {}),
    })) as Prisma.InputJsonValue;

    const submission = await this.prisma.verificationDocument.upsert({
      where: { userId },
      update: {
        status: 'pending',
        correctionNote: null,
        docs: docsPayload,
        submittedAt: new Date(),
        reviewedAt: null,
      },
      create: {
        userId,
        status: 'pending',
        docs: docsPayload,
      },
    });

    return submission;
  }

  async getStatus(userId: number) {
    const [user, submission] = await Promise.all([
      this.prisma.user.findUnique({
        where: { id: userId },
        select: { verified: true },
      }),
      this.prisma.verificationDocument.findUnique({
        where: { userId },
      }),
    ]);

    if (!user) {
      throw new NotFoundException('Usuario no encontrado.');
    }

    if (!submission) {
      return {
        verified: user.verified,
        status: user.verified ? 'verified' : 'not_submitted',
        correctionNote: null,
        docs: [],
        submittedAt: null,
        reviewedAt: null,
      };
    }

    return {
      verified: user.verified,
      ...submission,
    };
  }

  async reviewSubmission(submissionId: number, dto: ReviewVerificationDto) {
    const existing = await this.prisma.verificationDocument.findUnique({
      where: { id: submissionId },
      select: { id: true, userId: true },
    });

    if (!existing) {
      throw new NotFoundException('Solicitud de verificación no encontrada.');
    }

    const isVerified = dto.status === 'verified';

    const updated = await this.prisma.$transaction(async (tx) => {
      const submission = await tx.verificationDocument.update({
        where: { id: submissionId },
        data: {
          status: dto.status,
          correctionNote: isVerified ? null : (dto.correctionNote ?? null),
          reviewedAt: new Date(),
        },
      });

      await tx.user.update({
        where: { id: existing.userId },
        data: { verified: isVerified },
      });

      return submission;
    });

    return updated;
  }
}
