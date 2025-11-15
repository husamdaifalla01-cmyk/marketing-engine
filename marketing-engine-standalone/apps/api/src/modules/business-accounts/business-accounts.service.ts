import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../common/prisma/prisma.service';

@Injectable()
export class BusinessAccountsService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll() {
    return { message: 'Business accounts - implementation pending' };
  }
}
