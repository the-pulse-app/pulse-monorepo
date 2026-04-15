import { BadRequestException, Injectable } from '@nestjs/common';
import { parse } from 'csv-parse/sync';
import {
  BulkCompanyProfileInviteResponseDto,
  BulkCompanyProfileInviteRowResultDto,
} from '@/company/presentation/dtos/bulk-company-profile-invite-response.dto';
import { CreateCompanyProfileInviteUseCase } from '@/company/application/use-cases/create-company-profile-invite.use-case';

@Injectable()
export class BulkCreateCompanyProfileInvitesUseCase {
  constructor(
    private readonly createCompanyProfileInviteUseCase: CreateCompanyProfileInviteUseCase,
  ) {}

  async execute(params: {
    companyId: string;
    invitedByUserId: string;
    inviteType: 'employee' | 'employer';
    csv: string;
  }): Promise<BulkCompanyProfileInviteResponseDto> {
    const rows = parseCsvRows(params.csv);
    const results: BulkCompanyProfileInviteRowResultDto[] = [];

    for (const row of rows) {
      try {
        const created = await this.createCompanyProfileInviteUseCase.execute({
          companyId: params.companyId,
          invitedByUserId: params.invitedByUserId,
          inviteType: params.inviteType,
          data: {
            inviteType: params.inviteType,
            email: row.email,
            name: row.name,
            firstName: row.firstName,
            lastName: row.lastName,
          },
        });

        results.push({
          email: row.email,
          outcome: created.claimedAt ? 'existing' : 'created',
          profileId: created.id,
          message: 'Invitación procesada',
        });
      } catch (error) {
        results.push({
          email: row.email,
          outcome: 'failed',
          profileId: null,
          message: error instanceof Error ? error.message : 'Falló la fila',
        });
      }
    }

    return { results };
  }
}

function parseCsvRows(csv: string): Array<{
  email: string;
  name?: string;
  firstName?: string;
  lastName?: string;
}> {
  try {
    const rawRows = parse(csv, {
      bom: true,
      columns: false,
      relax_column_count: true,
      skip_empty_lines: true,
      trim: true,
    }) as string[][];

    if (rawRows.length === 0) {
      return [];
    }

    const firstRow = rawRows[0] ?? [];
    const hasHeader = readCell(firstRow, 0).toLowerCase() === 'email';
    const rows = hasHeader ? rawRows.slice(1) : rawRows;

    return rows
      .map((row) => ({
        email: readCell(row, 0),
        name: readOptionalCell(row, 1),
        firstName: readOptionalCell(row, 2),
        lastName: readOptionalCell(row, 3),
      }))
      .filter((row) => row.email);
  } catch {
    throw new BadRequestException('No pudimos leer el archivo CSV');
  }
}

function readCell(row: string[], index: number): string {
  return row[index]?.trim() ?? '';
}

function readOptionalCell(row: string[], index: number): string | undefined {
  return readCell(row, index) || undefined;
}
