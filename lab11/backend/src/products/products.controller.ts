import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { PositiveIntPipe } from '../common/pipes/positive-int.pipe';
import { CreateProductDto } from './products.dto';
import { ProductsService } from './products.service';

@Controller('products')
export class ProductsController {
  constructor(private readonly products: ProductsService) {}

  // GET /api/products            -> all products from PostgreSQL
  // GET /api/products?search=mo  -> filtered by name (case-insensitive ILIKE)
  @Get()
  findAll(@Query('search') search?: string) {
    return this.products.findAll(search);
  }

  // GET /api/products/3
  @Get(':id')
  findOne(@Param('id', PositiveIntPipe) id: number) {
    return this.products.findOne(id);
  }

  // POST /api/products           -> add a new product to PostgreSQL
  @Post()
  @UseGuards(JwtAuthGuard)
  create(@Body() dto: CreateProductDto) {
    return this.products.create(dto);
  }
}
