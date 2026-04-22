import { Logger } from '@nestjs/common';

import { EmailService } from './email.service';
import type { SendHtmlEmailInput } from '@/email/application/types/email.types';
import { EmailGatewayInterface } from '@/email/domain/interfaces/email-gateway.interface';

describe('EmailService', () => {
  let gateway: jest.Mocked<EmailGatewayInterface>;
  let sendHtmlMock: jest.Mock<Promise<void>, [SendHtmlEmailInput]>;
  let service: EmailService;

  beforeEach(() => {
    sendHtmlMock = jest.fn();
    gateway = {
      sendHtml: sendHtmlMock,
    } as jest.Mocked<EmailGatewayInterface>;
    service = new EmailService(gateway);
  });

  it('renders and sends a known template', async () => {
    await service.sendTemplate('onboarding-customer', {
      to: 'lucia@example.com',
      subject: 'Tus créditos ya están disponibles',
      scenarioId: 'credits',
      data: {
        company: { name: 'Banco Delta' },
        customer: { name: 'Lucía Fernández' },
        ledger: { credits: '18.000' },
        exploreUrl: 'https://pulse.app/actividades',
        unsubscribeUrl: 'https://pulse.app/preferencias/notificaciones',
      },
    });

    expect(sendHtmlMock).toHaveBeenCalledTimes(1);
    expect(sendHtmlMock).toHaveBeenCalledWith(
      expect.objectContaining({
        to: 'lucia@example.com',
        subject: 'Tus créditos ya están disponibles',
        html: expect.stringContaining('Lucía Fernández'),
        metadata: expect.objectContaining({
          templateId: 'onboarding-customer',
          scenarioId: 'credits',
        }),
      }),
    );
  });

  it('logs and continues for an unknown template id', async () => {
    const loggerSpy = jest
      .spyOn(Logger.prototype, 'error')
      .mockImplementation(() => undefined);

    await expect(
      service.sendTemplate('does-not-exist', {
        to: 'lucia@example.com',
        subject: 'Test',
        data: {},
      }),
    ).resolves.toBeUndefined();

    expect(sendHtmlMock).not.toHaveBeenCalled();
    expect(loggerSpy).toHaveBeenCalledWith(
      expect.stringContaining('email_template_send_failed'),
    );
  });

  it('logs and continues for an unknown scenario id', async () => {
    const loggerSpy = jest
      .spyOn(Logger.prototype, 'error')
      .mockImplementation(() => undefined);

    await expect(
      service.sendTemplate('onboarding-customer', {
        to: 'lucia@example.com',
        subject: 'Test',
        scenarioId: 'missing',
        data: {},
      }),
    ).resolves.toBeUndefined();

    expect(sendHtmlMock).not.toHaveBeenCalled();
    expect(loggerSpy).toHaveBeenCalledWith(
      expect.stringContaining('email_template_send_failed'),
    );
  });

  it('logs and continues when the gateway fails', async () => {
    const loggerSpy = jest
      .spyOn(Logger.prototype, 'error')
      .mockImplementation(() => undefined);

    sendHtmlMock.mockRejectedValueOnce(new Error('SMTP error'));

    await expect(
      service.sendHtml({
        to: 'lucia@example.com',
        subject: 'Test',
        html: '<p>Hola</p>',
      }),
    ).resolves.toBeUndefined();

    expect(loggerSpy).toHaveBeenCalledWith(
      expect.stringContaining('email_send_failed'),
    );
  });
});
