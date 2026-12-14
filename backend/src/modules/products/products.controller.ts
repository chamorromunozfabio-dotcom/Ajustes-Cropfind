import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiCookieAuth, ApiTags } from '@nestjs/swagger';
import {
  CurrentUser,
  type AuthUserPayload,
} from '../../shared/decorators/current-user.decorator.js';
import { Public } from '../../shared/decorators/public.decorator.js';
import { VerifiedGuard } from '../../shared/guards/verified.guard.js';
import { CreateProductDto } from './dto/create-product.dto.js';
import { QueryProductsDto } from './dto/query-products.dto.js';
import { UpdateProductDto } from './dto/update-product.dto.js';
import { ProductsService } from './products.service.js';

@ApiTags('Products')
@Controller('products')
export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}

  @Public()
  @Get()
  findAll(@Query() query: QueryProductsDto) {
    return this.productsService.findAll(query);
  }

  @ApiCookieAuth('cropfind_access')
  @Get('mine')
  async findMine(@CurrentUser() user: AuthUserPayload) {
    return { items: await this.productsService.findMine(user.sub) };
  }

  @Public()
  @Get(':id')
  async findOne(@Param('id', ParseIntPipe) id: number) {
    return { product: await this.productsService.findOne(id) };
  }

  @ApiCookieAuth('cropfind_access')
  @UseGuards(VerifiedGuard)
  @Post()
  async create(
    @CurrentUser() user: AuthUserPayload,
    @Body() dto: CreateProductDto,
  ) {
    return { product: await this.productsService.create(user.sub, dto) };
  }

  @ApiCookieAuth('cropfind_access')
  @UseGuards(VerifiedGuard)
  @Patch(':id')
  async update(
    @CurrentUser() user: AuthUserPayload,
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateProductDto,
  ) {
    return { product: await this.productsService.update(user.sub, id, dto) };
  }

  @ApiCookieAuth('cropfind_access')
  @UseGuards(VerifiedGuard)
  @Delete(':id')
  remove(
    @CurrentUser() user: AuthUserPayload,
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.productsService.remove(user.sub, id);
  }
}
