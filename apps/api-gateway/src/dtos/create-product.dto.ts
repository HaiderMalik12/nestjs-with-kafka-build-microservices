import { IsNotEmpty, IsNumber, IsOptional, IsPositive, IsString, Min } from "class-validator";

export class CreateProductDTO{

    @IsNotEmpty()
    @IsString()
    name: string;

    @IsNumber()
    @Min(1)
    @IsNotEmpty()
    @IsPositive()
    price: number;


    @IsString()
    @IsOptional()
    description?: string;

    @IsNumber()
    @IsOptional()
    @IsPositive()
    stock?: number;
}