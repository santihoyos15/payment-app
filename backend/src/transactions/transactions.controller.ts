import { Controller, Get, Post, Body, Param, HttpCode, HttpStatus } from '@nestjs/common';
import { TransactionsService } from './transactions.service';
import { CreateTransactionDto } from './dto/transaction.dto';

@Controller('transactions')
export class TransactionsController {
  constructor(private readonly transactionsService: TransactionsService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async createPayment(@Body() createTransactionDto: CreateTransactionDto) {
    return this.transactionsService.createPayment(createTransactionDto);
  }

  @Get()
  async findAll() {
    return this.transactionsService.findAll();
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    return this.transactionsService.findById(id);
  }

  @Get(':id/status')
  async refreshStatus(@Param('id') id: string) {
    return this.transactionsService.refreshStatus(id);
  }

  @Get('reference/:reference')
  async findByReference(@Param('reference') reference: string) {
    return this.transactionsService.findByReference(reference);
  }
}
