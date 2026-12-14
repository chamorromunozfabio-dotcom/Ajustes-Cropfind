import { Transform } from 'class-transformer';
import {
  IsIn,
  IsNotEmpty,
  IsString,
  MaxLength,
  ValidateIf,
} from 'class-validator';

const trimString = ({ value }: { value: unknown }) =>
  typeof value === 'string' ? value.trim() : value;

export class ReviewVerificationDto {
  @IsIn(['verified', 'needs_correction'], {
    message: 'El estado debe ser verified o needs_correction.',
  })
  status!: 'verified' | 'needs_correction';

  @ValidateIf((dto: ReviewVerificationDto) => dto.status === 'needs_correction')
  @Transform(trimString)
  @IsString({ message: 'Debes indicar una nota de corrección.' })
  @IsNotEmpty({
    message: 'La nota de corrección es obligatoria al solicitar ajustes.',
  })
  @MaxLength(500)
  correctionNote?: string;
}
