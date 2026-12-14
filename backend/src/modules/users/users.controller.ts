import { Body, Controller, Get, Param, Patch } from '@nestjs/common';
import { ApiCookieAuth, ApiTags } from '@nestjs/swagger';
import {
  CurrentUser,
  type AuthUserPayload,
} from '../../shared/decorators/current-user.decorator.js';
import { Public } from '../../shared/decorators/public.decorator.js';
import { UpdateProfileDto } from './dto/update-profile.dto.js';
import { UsersService } from './users.service.js';

@ApiTags('Users')
@ApiCookieAuth('cropfind_access')
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get('me')
  async getMe(@CurrentUser() user: AuthUserPayload) {
    return { user: await this.usersService.getMe(user.sub) };
  }

  @Patch('me')
  async updateMe(
    @CurrentUser() user: AuthUserPayload,
    @Body() dto: UpdateProfileDto,
  ) {
    return { user: await this.usersService.updateMe(user.sub, dto) };
  }
}

@ApiTags('Companies')
@Controller('companies')
export class CompaniesController {
  constructor(private readonly usersService: UsersService) {}

  @Public()
  @Get(':slug')
  async getBySlug(@Param('slug') slug: string) {
    return { company: await this.usersService.getPublicCompanyBySlug(slug) };
  }
}
