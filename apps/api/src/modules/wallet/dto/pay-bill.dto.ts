import { ApiProperty } from '@nestjs/swagger';
import { IsString } from 'class-validator';

export class PayBillDto {
  @ApiProperty({ example: 'bill_elec_2026_10' })
  @IsString()
  billId: string;
}
