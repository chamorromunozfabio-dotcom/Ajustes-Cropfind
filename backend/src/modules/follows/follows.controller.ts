import { Controller, Delete, Get, Param, Post } from '@nestjs/common';
import { ApiCookieAuth, ApiTags } from '@nestjs/swagger';
import {
  CurrentUser,
  type AuthUserPayload,
} from '../../shared/decorators/current-user.decorator.js';
import { FollowsService } from './follows.service.js';

@ApiTags('Follows')
@ApiCookieAuth('cropfind_access')
@Controller('follows')
export class FollowsController {
  constructor(private readonly followsService: FollowsService) {}

  @Get()
  async listMine(@CurrentUser() user: AuthUserPayload) {
    return { slugs: await this.followsService.listMine(user.sub) };
  }

  @Post(':slug')
  follow(
    @CurrentUser() user: AuthUserPayload,
    @Param('slug') slug: string,
  ) {
    return this.followsService.follow(user.sub, slug);
  }

  @Delete(':slug')
  unfollow(
    @CurrentUser() user: AuthUserPayload,
    @Param('slug') slug: string,
  ) {
    return this.followsService.unfollow(user.sub, slug);
  }
}
