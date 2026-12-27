import {
  Injectable,
  Logger,
  NotFoundException,
  OnModuleInit,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { ILike, Repository } from 'typeorm';
import { Product } from './product.entity';
import { CreateProductDto, UpdateProductDto } from './products.dto';

@Injectable()
export class ProductsService implements OnModuleInit {
  private readonly logger = new Logger(ProductsService.name);

  constructor(
    @InjectRepository(Product)
    private readonly productsRepo: Repository<Product>,
  ) {}

  async onModuleInit(): Promise<void> {
    const count = await this.productsRepo.count();
    if (count > 0) return;

    const defaults = [
      {
        name: 'Wireless Headphones',
        price: 4500,
        icon: '🎧',
        description: 'Comfortable headphones for music and calls.',
      },
      {
        name: 'Smart Watch',
        price: 6500,
        icon: '⌚',
        description: 'Track your daily activity in style.',
      },
      {
        name: 'Everyday Backpack',
        price: 2800,
        icon: '🎒',
        description: 'A spacious backpack for work and university.',
      },
      {
        name: 'Running Shoes',
        price: 5200,
        icon: '👟',
        description: 'Lightweight shoes for everyday comfort.',
      },
      {
        name: 'Travel Mug',
        price: 1500,
        icon: '☕',
        description: 'Keep your favorite drink close on busy days.',
      },
      {
        name: 'Wireless Mouse',
        price: 2200,
        icon: '🖱️',
        description: 'Smooth navigation for study and work.',
      },
    ];

    await this.productsRepo.save(this.productsRepo.create(defaults));
    this.logger.log('Seeded 6 default ShopNest products into PostgreSQL');
  }

  async findAll(search?: string): Promise<Product[]> {
    const q = (search ?? '').trim();
    if (q) {
      return this.productsRepo.find({
        where: { name: ILike(`%${q}%`) },
        order: { id: 'ASC' },
      });
    }
    return this.productsRepo.find({ order: { id: 'ASC' } });
  }

  async findOne(id: number): Promise<Product> {
    const product = await this.productsRepo.findOne({ where: { id } });
    if (!product) throw new NotFoundException(`Product ${id} not found`);
    return product;
  }

  async create(dto: CreateProductDto): Promise<Product> {
    const product = this.productsRepo.create({
      name: dto.name,
      price: dto.price,
      icon: dto.icon || '🛍️',
      description: dto.description,
    });
    return this.productsRepo.save(product);
  }

  async update(id: number, dto: UpdateProductDto): Promise<Product> {
    const product = await this.findOne(id);
    if (dto.name !== undefined) product.name = dto.name;
    if (dto.price !== undefined) product.price = dto.price;
    if (dto.icon !== undefined) product.icon = dto.icon || '🛍️';
    if (dto.description !== undefined) product.description = dto.description;
    return this.productsRepo.save(product);
  }

  async remove(id: number): Promise<{ deletedId: number; name: string }> {
    const product = await this.findOne(id);
    const snapshot = { deletedId: product.id, name: product.name };
    await this.productsRepo.remove(product);
    return snapshot;
  }
}
