import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../common/prisma/prisma.service';

@Injectable()
export class EnterpriseService {
  constructor(private readonly prisma: PrismaService) {}

  async getEnterpriseInfo() {
    return { message: 'Enterprise - implementation pending' };
  }
}
