import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../common/prisma/prisma.service';

@Injectable()
export class IotService {
  constructor(private readonly prisma: PrismaService) {}

  async getDevices() {
    return { message: 'IoT devices - implementation pending' };
  }
}
