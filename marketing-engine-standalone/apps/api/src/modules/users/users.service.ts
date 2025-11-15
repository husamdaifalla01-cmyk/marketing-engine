import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../common/prisma/prisma.service';

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll() {
    // TODO: Implement user listing
    return { message: 'Users list - implementation pending' };
  }

  async findOne(id: string) {
    // TODO: Implement user retrieval
    return { message: `User ${id} - implementation pending` };
  }
}
