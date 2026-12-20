import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
  Post,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { AuthUser, CurrentUser } from '../common/current-user.decorator';
import { CreateReviewDto } from './reviews.dto';
import { ReviewsService } from './reviews.service';

@Controller('reviews')
export class ReviewsController {
  constructor(private readonly reviews: ReviewsService) {}

  // GET /api/reviews  (public - reads from PostgreSQL)
  @Get()
  findAll() {
    return this.reviews.findAll();
  }

  // POST /api/reviews  (login required; author = logged-in user's name)
  @Post()
  @UseGuards(JwtAuthGuard)
  create(@CurrentUser() u: AuthUser, @Body() dto: CreateReviewDto) {
    return this.reviews.create(u, dto);
  }

  // DELETE /api/reviews/:id  (login required; deletes user's own review)
  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  remove(
    @CurrentUser() u: AuthUser,
    @Param('id', new ParseUUIDPipe()) id: string,
  ) {
    return this.reviews.remove(u, id);
  }
}
