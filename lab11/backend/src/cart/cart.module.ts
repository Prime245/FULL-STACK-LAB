import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from '../auth/user.entity';
import { ProductsModule } from '../products/products.module';
import { CartItem } from './cart-item.entity';
import { CartController } from './cart.controller';
import { CartService } from './cart.service';

@Module({
  imports: [TypeOrmModule.forFeature([CartItem, User]), ProductsModule],
  controllers: [CartController],
  providers: [CartService],
  exports: [CartService], // OrdersModule reads + clears the cart at checkout
})
export class CartModule {}
