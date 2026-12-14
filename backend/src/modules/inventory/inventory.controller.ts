import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
} from '@nestjs/common';
import { ApiCookieAuth, ApiTags } from '@nestjs/swagger';
import {
  CurrentUser,
  type AuthUserPayload,
} from '../../shared/decorators/current-user.decorator.js';
import { CreateMovementDto } from './dto/create-movement.dto.js';
import { UpdateInventoryDto } from './dto/update-inventory.dto.js';
import { InventoryService } from './inventory.service.js';

@ApiTags('Inventory')
@ApiCookieAuth('cropfind_access')
@Controller('inventory')
export class InventoryController {
  constructor(private readonly inventoryService: InventoryService) {}

  @Get()
  async listMine(@CurrentUser() user: AuthUserPayload) {
    return { items: await this.inventoryService.listMine(user.sub) };
  }

  @Patch(':productId')
  async updateSettings(
    @CurrentUser() user: AuthUserPayload,
    @Param('productId', ParseIntPipe) productId: number,
    @Body() dto: UpdateInventoryDto,
  ) {
    return {
      item: await this.inventoryService.updateSettings(
        user.sub,
        productId,
        dto,
      ),
    };
  }

  @Post(':productId/movements')
  async registerMovement(
    @CurrentUser() user: AuthUserPayload,
    @Param('productId', ParseIntPipe) productId: number,
    @Body() dto: CreateMovementDto,
  ) {
    return this.inventoryService.registerMovement(user.sub, productId, dto);
  }
}
