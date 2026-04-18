jest.mock(
  'nodemailer',
  () => ({
    createTransport: jest.fn(),
  }),
  { virtual: true },
);

import { Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

import { BrevoSmtpEmailGateway } from './brevo-smtp-email.gateway';

describe('BrevoSmtpEmailGateway', () => {
  const createTransport = jest.requireMock('nodemailer')
    .createTransport as jest.Mock;

  beforeEach(() => {
    createTransport.mockReset();
    jest.restoreAllMocks();
  });

  it('sends html using configured SMTP transport', async () => {
    const sendMail = jest.fn().mockResolvedValue(undefined);
    createTransport.mockReturnValue({ sendMail });

    const gateway = new BrevoSmtpEmailGateway(
      new ConfigService({
        EMAIL_USER: 'user',
        EMAIL_PASSWORD: 'pass',
        EMAIL_FROM: 'no-reply@pulse.app',
        EMAIL_FROM_NAME: 'Pulse',
      }),
    );

    await gateway.sendHtml({
      to: 'lucia@example.com',
      subject: 'Hola',
      html: '<p>Hola</p>',
    });

    expect(createTransport).toHaveBeenCalledWith(
      expect.objectContaining({
        host: 'smtp-relay.brevo.com',
        port: 587,
        secure: false,
      }),
    );
    expect(sendMail).toHaveBeenCalledWith({
      from: '"Pulse" <no-reply@pulse.app>',
      to: 'lucia@example.com',
      subject: 'Hola',
      html: '<p>Hola</p>',
    });
  });

  it('warns and stays disabled when config is missing', async () => {
    const loggerSpy = jest
      .spyOn(Logger.prototype, 'warn')
      .mockImplementation(() => undefined);

    const gateway = new BrevoSmtpEmailGateway(new ConfigService({}));

    await expect(
      gateway.sendHtml({
        to: 'lucia@example.com',
        subject: 'Hola',
        html: '<p>Hola</p>',
      }),
    ).rejects.toThrow('El transporte de email no está configurado.');

    expect(loggerSpy).toHaveBeenCalled();
    expect(createTransport).not.toHaveBeenCalled();
  });
});
