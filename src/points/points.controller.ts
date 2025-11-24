import {
  Controller,
  Get,
  Post,
  Body,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBadRequestResponse,
} from '@nestjs/swagger';
import { PointsService } from './points.service';
import { AddTransactionDto } from './dto/add-transaction.dto';
import { SpendPointsDto } from './dto/spend-points.dto';
import { PayerPointsDto } from './dto/payer-points.dto';

@ApiTags('points')
@Controller('v1/points')
export class PointsController {
  constructor(private readonly pointsService: PointsService) {}

  @Post('transactions')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({
    summary: 'Add a transaction',
    description: 'Adds a new transaction record for a specific payer with points and timestamp.',
  })
  @ApiResponse({
    status: 201,
    description: 'Transaction added successfully',
    schema: {
      type: 'object',
      properties: {
        message: {
          type: 'string',
          example: 'Transaction added successfully',
        },
      },
    },
  })
  @ApiBadRequestResponse({
    description: 'Invalid input data',
  })
  addTransaction(@Body() addTransactionDto: AddTransactionDto) {
    return this.pointsService.addTransaction(addTransactionDto);
  }

  @Post('spend')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Spend points',
    description:
      'Spends points following these rules: oldest points (by timestamp) are spent first, and points for any payer cannot go below zero.',
  })
  @ApiResponse({
    status: 200,
    description: 'Points spent successfully',
    type: [PayerPointsDto],
  })
  @ApiBadRequestResponse({
    description: 'Insufficient points or invalid input',
    schema: {
      type: 'object',
      properties: {
        statusCode: { type: 'number', example: 400 },
        message: {
          type: 'string',
          example: 'Insufficient points. Available: 5000, Requested: 10000',
        },
        error: { type: 'string', example: 'Bad Request' },
      },
    },
  })
  spendPoints(@Body() spendPointsDto: SpendPointsDto): PayerPointsDto[] {
    return this.pointsService.spendPoints(spendPointsDto);
  }

  @Get('balance')
  @ApiOperation({
    summary: 'Get balances',
    description: 'Returns the current balance for all payers.',
  })
  @ApiResponse({
    status: 200,
    description: 'Current balances for all payers',
    schema: {
      type: 'object',
      additionalProperties: {
        type: 'number',
      },
      example: {
        SHOPIFY: 1000,
        EBAY: 0,
        AMAZON: 5300,
      },
    },
  })
  getBalances(): Record<string, number> {
    return this.pointsService.getBalances();
  }
}

