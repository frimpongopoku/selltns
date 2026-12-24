import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Put,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { CollectionsService } from './collections.service';
import type { CollectionInput } from '../common/types';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { CurrentUser } from '../auth/current-user.decorator';
import type { SessionPayload } from '../auth/jwt-auth.guard';

@Controller('collections')
export class CollectionsController {
  constructor(private readonly collectionsService: CollectionsService) {}

  // Public — the storefront reads collections straight from these GETs.
  @Get()
  findAll(
    @Query('tenantId') tenantId: string,
    @Query('paginate') paginate?: string,
    @Query('cursor') cursor?: string,
    @Query('limit') limit?: string,
    @Query('q') q?: string,
    @Query('tag') tag?: string,
    @Query('includeAffiliate') includeAffiliate?: string,
  ) {
    if (paginate === 'true') {
      return this.collectionsService.findAllPaginated(
        tenantId,
        {
          cursor,
          limit: limit ? Number(limit) : undefined,
          q,
          tag,
        },
        includeAffiliate === 'true',
      );
    }
    return this.collectionsService.findAll(
      tenantId,
      includeAffiliate === 'true',
    );
  }

  // Must come before `:id` or Nest would try to look up a collection with id "tags".
  @Get('tags')
  findDistinctTags(@Query('tenantId') tenantId: string) {
    return this.collectionsService.findDistinctTags(tenantId);
  }

  @Get(':id')
  findOne(
    @Param('id') id: string,
    @Query('tenantId') tenantId: string,
    @Query('includeAffiliate') includeAffiliate?: string,
  ) {
    return this.collectionsService.findOne(
      id,
      tenantId,
      includeAffiliate === 'true',
    );
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('OWNER', 'MANAGER')
  @Post()
  create(@CurrentUser() user: SessionPayload, @Body() body: CollectionInput) {
    return this.collectionsService.create({ ...body, tenantId: user.tenantId });
  }

  // Storefront home-page order. Before `:id` routes.
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('OWNER', 'MANAGER')
  @Put('home-order')
  setHomeOrder(
    @CurrentUser() user: SessionPayload,
    @Body('ids') ids: string[],
  ) {
    return this.collectionsService.setHomeOrder(user.tenantId, ids);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('OWNER', 'MANAGER')
  @Patch(':id')
  update(
    @Param('id') id: string,
    @CurrentUser() user: SessionPayload,
    @Body() body: CollectionInput,
  ) {
    return this.collectionsService.update(id, user.tenantId, body);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('OWNER', 'MANAGER')
  @Delete(':id')
  remove(@Param('id') id: string, @CurrentUser() user: SessionPayload) {
    return this.collectionsService.remove(id, user.tenantId);
  }
}
