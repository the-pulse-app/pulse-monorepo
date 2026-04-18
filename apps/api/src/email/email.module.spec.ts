import { Test } from '@nestjs/testing';

import { EmailModule } from '@/email/email.module';
import { EmailServiceInterface } from '@/email/domain/interfaces/email-service.interface';

describe('EmailModule', () => {
  it('exposes the email service for consumer modules', async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [EmailModule],
    }).compile();

    expect(moduleRef.get(EmailServiceInterface)).toBeDefined();
  });
});
