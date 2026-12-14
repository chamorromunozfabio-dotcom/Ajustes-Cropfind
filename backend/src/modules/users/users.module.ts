import { Module } from '@nestjs/common';
import { CompaniesController, UsersController } from './users.controller.js';
import { UsersService } from './users.service.js';

@Module({
  controllers: [UsersController, CompaniesController],
  providers: [UsersService],
  exports: [UsersService],
})
export class UsersModule {}
