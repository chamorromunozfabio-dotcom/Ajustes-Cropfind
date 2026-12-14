import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Post,
} from '@nestjs/common';
import { ApiCookieAuth, ApiTags } from '@nestjs/swagger';
import {
  CurrentUser,
  type AuthUserPayload,
} from '../../shared/decorators/current-user.decorator.js';
import { CreateOrderDto } from './dto/create-order.dto.js';
import { OrdersService } from './orders.service.js';

@ApiTags('Orders')
@ApiCookieAuth('cropfind_access')
@Controller('orders')
export class OrdersController {
  constructor(private readonly ordersService: OrdersService) {}

  @Get()
  async listMine(@CurrentUser() user: AuthUserPayload) {
    return { items: await this.ordersService.listMine(user.sub) };
  }

  @Get(':id')
  async findOne(
    @CurrentUser() user: AuthUserPayload,
    @Param('id', ParseIntPipe) id: number,
  ) {
    return { order: await this.ordersService.findOneMine(user.sub, id) };
  }

  @Post()
  async create(
    @CurrentUser() user: AuthUserPayload,
    @Body() dto: CreateOrderDto,
  ) {
    return { order: await this.ordersService.create(user.sub, dto) };
  }
}
