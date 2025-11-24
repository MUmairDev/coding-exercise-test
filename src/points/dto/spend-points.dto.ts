import { IsInt, Min } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class SpendPointsDto {
  @ApiProperty({
    description: 'Number of points to spend (must be a positive integer)',
    example: 5000,
    minimum: 1,
  })
  @IsInt()
  @Min(1)
  points: number;
}

