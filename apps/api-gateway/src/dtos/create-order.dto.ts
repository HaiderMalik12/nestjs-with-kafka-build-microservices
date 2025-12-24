import { Type } from "class-transformer";
import { ArrayMinSize, IsArray, IsInt, IsNotEmpty, IsString, Min, Validate, ValidateNested } from "class-validator";

class CreateOrderItemDTO {
    @IsString()
    @IsNotEmpty()
    productId: string;

    @IsNotEmpty()
    @IsInt()
    @Min(1)
    quantity: number;
}

export class CreateOrderDTO {  

    @IsArray()
    @ArrayMinSize(1)
    @ValidateNested({ each: true }) 
    @Type(() => CreateOrderItemDTO) 
    items: CreateOrderItemDTO[];
}