import { Module } from '@nestjs/common';
import { VerifiedGuard } from '../../shared/guards/verified.guard.js';
import { ProductsController } from './products.controller.js';
import { ProductsService } from './products.service.js';

@Module({
  controllers: [ProductsController],
  providers: [ProductsService, VerifiedGuard],
  exports: [ProductsService],
})
export class ProductsModule {}
