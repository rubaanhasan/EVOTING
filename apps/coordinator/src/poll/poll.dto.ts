import { IsArray, IsNumber, IsString, ArrayMinSize } from "class-validator";

export class CreatePollDto {
  @IsString()
  title!: string;

  @IsNumber()
  startTime!: number;

  @IsNumber()
  endTime!: number;

  @IsArray()
  @ArrayMinSize(2)
  @IsString({ each: true })
  options!: string[];
}
