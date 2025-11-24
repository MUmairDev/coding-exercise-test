import { IsString, IsInt, IsDateString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class AddTransactionDto {
  @ApiProperty({
    description: 'Name of the payer (e.g., "SHOPIFY", "AMAZON", "EBAY")',
    example: 'SHOPIFY',
  })
  @IsString()
  payer: string;

  @ApiProperty({
    description: 'Points amount (can be positive or negative)',
    example: 1000,
  })
  @IsInt()
  points: number;

  @ApiProperty({
    description: 'ISO 8601 date string representing when the transaction occurred',
    example: '2024-07-02T14:00:00Z',
  })
  @IsDateString()
  timestamp: string;
}

