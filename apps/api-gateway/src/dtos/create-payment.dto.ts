import {
  IsIn,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
} from 'class-validator';

export class CreatePaymentDTO {
  @IsString()
  @IsNotEmpty()
  orderId: string;

  @IsNotEmpty()
  @IsNumber()
  amount: number;

  @IsString()
  @IsNotEmpty()
  @IsIn(['stripe', 'paypal', 'razorpay'])
  provider: string;

  @IsOptional()
  @IsString()
  currency?: string;
}
