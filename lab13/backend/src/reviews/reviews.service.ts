import {
  ForbiddenException,
  Injectable,
  Logger,
  NotFoundException,
  OnModuleInit,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AuthUser } from '../common/current-user.decorator';
import { Review } from './review.entity';
import { CreateReviewDto } from './reviews.dto';

@Injectable()
export class ReviewsService implements OnModuleInit {
  private readonly logger = new Logger(ReviewsService.name);

  constructor(
    @InjectRepository(Review)
    private readonly reviewsRepo: Repository<Review>,
  ) {}

  async onModuleInit(): Promise<void> {
    const count = await this.reviewsRepo.count();
    if (count > 0) return;

    const defaults = [
      {
        author: 'Ali Khan',
        rating: 5,
        comment: 'The headphones are comfortable and sound excellent.',
      },
      {
        author: 'Sara Ahmed',
        rating: 5,
        comment: 'A simple shopping experience. Loved the backpack!',
      },
      {
        author: 'Hamza Malik',
        rating: 4,
        comment: 'The watch looks great and is easy to use.',
      },
    ];

    await this.reviewsRepo.save(this.reviewsRepo.create(defaults));
    this.logger.log('Seeded 3 default customer reviews into PostgreSQL');
  }

  async findAll(): Promise<Review[]> {
    return this.reviewsRepo.find({ order: { createdAt: 'DESC' } });
  }

  async create(user: AuthUser, dto: CreateReviewDto): Promise<Review> {
    const review = this.reviewsRepo.create({
      author: user.name,
      userId: user.sub,
      rating: dto.rating,
      comment: dto.comment,
    });
    return this.reviewsRepo.save(review);
  }

  async remove(user: AuthUser, id: string): Promise<{ deletedId: string }> {
    const review = await this.reviewsRepo.findOne({ where: { id } });
    if (!review) throw new NotFoundException('Review not found');

    if (!review.userId || review.userId !== user.sub) {
      throw new ForbiddenException('You can only delete reviews you posted');
    }

    await this.reviewsRepo.remove(review);
    return { deletedId: id };
  }
}
