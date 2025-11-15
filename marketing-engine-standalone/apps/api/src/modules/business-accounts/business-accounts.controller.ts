import { Controller, Get } from '@nestjs/common';
import { BusinessAccountsService } from './business-accounts.service';

@Controller('business-accounts')
export class BusinessAccountsController {
  constructor(private readonly businessAccountsService: BusinessAccountsService) {}

  @Get()
  findAll() {
    return this.businessAccountsService.findAll();
  }
}
