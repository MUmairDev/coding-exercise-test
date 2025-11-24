import { ApiProperty } from '@nestjs/swagger';

export class PayerPointsDto {
  @ApiProperty({
    description: 'Name of the payer',
    example: 'SHOPIFY',
  })
  payer: string;

  @ApiProperty({
    description: 'Points spent (negative number)',
    example: -100,
  })
  points: number;
}

