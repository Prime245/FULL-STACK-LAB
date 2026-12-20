import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CartService } from '../cart/cart.service';
import { Order } from './order.entity';
import { CheckoutDto } from './orders.dto';

@Injectable()
export class OrdersService {
  constructor(
    @InjectRepository(Order)
    private readonly ordersRepo: Repository<Order>,
    private readonly cart: CartService,
  ) {}

  // Checkout = turn the user's PostgreSQL cart into a persisted order, then empty the cart.
  async checkout(userId: string, dto: CheckoutDto): Promise<Order> {
    const { items, total } = await this.cart.getCart(userId);
    if (!items.length) throw new BadRequestException('Your cart is empty');

    const order = this.ordersRepo.create({
      id: 'SN-' + Date.now().toString().slice(-8),
      userId,
      items, // snapshot: later price changes won't alter old orders
      total,
      shipping: {
        name: dto.name.trim(),
        email: dto.email.trim(),
        phone: dto.phone.trim(),
        address: dto.address.trim(),
      },
      paymentMethod: dto.paymentMethod ?? 'Cash on Delivery (Demo)',
      status: 'confirmed',
    });

    const saved = await this.ordersRepo.save(order);
    await this.cart.clear(userId);
    return saved;
  }

  async findMine(userId: string): Promise<Order[]> {
    return this.ordersRepo.find({
      where: { userId },
      order: { createdAt: 'DESC' },
    });
  }

  async findOne(userId: string, id: string): Promise<Order> {
    // Filter by userId too -> users can't read each other's orders
    const order = await this.ordersRepo.findOne({
      where: { id, userId },
    });
    if (!order) throw new NotFoundException('Order not found');
    return order;
  }

  async cancel(userId: string, id: string): Promise<Order> {
    const order = await this.findOne(userId, id);
    if (order.status === 'cancelled') {
      throw new BadRequestException('Order is already cancelled');
    }
    order.status = 'cancelled';
    return this.ordersRepo.save(order);
  }
}
