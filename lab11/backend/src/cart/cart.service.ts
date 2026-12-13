import {
  BadRequestException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../auth/user.entity';
import { ProductsService } from '../products/products.service';
import { CartItem } from './cart-item.entity';

const MAX_QTY = 99;

@Injectable()
export class CartService {
  constructor(
    @InjectRepository(CartItem)
    private readonly cartRepo: Repository<CartItem>,
    @InjectRepository(User)
    private readonly usersRepo: Repository<User>,
    private readonly products: ProductsService,
  ) {}

  private async ensureUserExists(userId: string): Promise<void> {
    const exists = await this.usersRepo.exist({ where: { id: userId } });
    if (!exists) {
      throw new UnauthorizedException('Account not found. Please log in again.');
    }
  }

  // Builds the response the cart modal needs: rows + totals.
  // Prices are looked up from PostgreSQL, so the client can't fake them.
  async getCart(userId: string) {
    const rows = await this.cartRepo.find({
      where: { userId },
      relations: ['product'],
      order: { id: 'ASC' },
    });

    const lines = rows.map((row) => {
      const p = row.product;
      return {
        productId: p.id,
        name: p.name,
        icon: p.icon,
        price: p.price,
        quantity: row.quantity,
        subtotal: p.price * row.quantity,
      };
    });

    return {
      items: lines,
      totalItems: lines.reduce((s, l) => s + l.quantity, 0),
      total: lines.reduce((s, l) => s + l.subtotal, 0),
    };
  }

  async addItem(userId: string, productId: number, quantity = 1) {
    await this.ensureUserExists(userId);
    await this.products.findOne(productId); // throws 404 if product doesn't exist

    const existing = await this.cartRepo.findOne({
      where: { userId, productId },
    });

    const newQty = (existing?.quantity ?? 0) + quantity;
    if (newQty > MAX_QTY) {
      throw new BadRequestException(
        `Maximum quantity is ${MAX_QTY} per product`,
      );
    }

    if (existing) {
      existing.quantity = newQty;
      await this.cartRepo.save(existing);
    } else {
      const created = this.cartRepo.create({ userId, productId, quantity });
      await this.cartRepo.save(created);
    }

    return this.getCart(userId);
  }

  async updateQuantity(userId: string, productId: number, quantity: number) {
    const item = await this.cartRepo.findOne({
      where: { userId, productId },
    });
    if (!item) throw new NotFoundException('Item is not in your cart');

    item.quantity = quantity;
    await this.cartRepo.save(item);
    return this.getCart(userId);
  }

  async removeItem(userId: string, productId: number) {
    await this.cartRepo.delete({ userId, productId });
    return this.getCart(userId);
  }

  async clear(userId: string) {
    await this.cartRepo.delete({ userId });
  }
}
