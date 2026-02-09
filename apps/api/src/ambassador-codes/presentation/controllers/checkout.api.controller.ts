import { Controller, Post, Body } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { ValidateAmbassadorCodeUseCase } from '@/ambassador-codes/application/use-cases/validate-ambassador-code.use-case';
import {
  ValidateAmbassadorCodeRequestDto,
  ValidateAmbassadorCodeResponseDto,
} from '@/ambassador-codes/presentation/dtos/validate-ambassador-code.dto';

@ApiTags('Checkout')
@Controller('checkout')
export class CheckoutController {
  constructor(
    private readonly validateAmbassadorCodeUseCase: ValidateAmbassadorCodeUseCase,
  ) {}

  @Post('validate-ambassador-code')
  @ApiOperation({ summary: 'Validate ambassador code for activity' })
  @ApiResponse({
    status: 200,
    description: 'Validation result',
    type: ValidateAmbassadorCodeResponseDto,
  })
  async validateAmbassadorCode(
    @Body() body: ValidateAmbassadorCodeRequestDto,
  ): Promise<ValidateAmbassadorCodeResponseDto> {
    return this.validateAmbassadorCodeUseCase.execute(body.activityId, body.code);
  }
}
