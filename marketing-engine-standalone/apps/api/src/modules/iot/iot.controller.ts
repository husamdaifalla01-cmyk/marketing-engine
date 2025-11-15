import { Controller, Get } from '@nestjs/common';
import { IotService } from './iot.service';

@Controller('iot')
export class IotController {
  constructor(private readonly iotService: IotService) {}

  @Get('devices')
  getDevices() {
    return this.iotService.getDevices();
  }
}
