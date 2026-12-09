import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryColumn,
} from 'typeorm';
import { User } from '../auth/user.entity';

export interface OrderItemSnapshot {
  productId: number;
  name: string;
  icon: string;
  price: number;
  quantity: number;
  subtotal: number;
}

export interface ShippingDetails {
  name: string;
  email: string;
  phone: string;
  address: string;
}

@Entity('orders')
export class Order {
  @PrimaryColumn({ length: 32 })
  id: string;

  @Column({ name: 'user_id', type: 'uuid' })
  userId: string;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user: User;

  @Column({ type: 'jsonb' })
  items: OrderItemSnapshot[];

  @Column({ type: 'int' })
  total: number;

  @Column({ type: 'jsonb' })
  shipping: ShippingDetails;

  @Column({
    name: 'payment_method',
    length: 60,
    default: 'Cash on Delivery (Demo)',
  })
  paymentMethod: string;

  @Column({ length: 30, default: 'confirmed' })
  status: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;
}
