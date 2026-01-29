const createPreferenceMock = jest.fn();

jest.mock('mercadopago', () => ({
  MercadoPagoConfig: jest.fn(),
  Preference: jest.fn().mockImplementation(() => ({
    create: createPreferenceMock,
  })),
}));

import { MercadoPagoProcessor } from './mercadopago.processor';
import { parseMarketplaceFeeRate } from './mercadopago.fees';

describe('MercadoPagoProcessor marketplace fee', () => {
  beforeEach(() => {
    createPreferenceMock.mockReset();
    createPreferenceMock.mockResolvedValue({ init_point: 'https://checkout' });
  });

  it('parses marketplace fee rate from config', () => {
    expect(parseMarketplaceFeeRate(undefined, 0.15)).toBe(0.15);
    expect(parseMarketplaceFeeRate('0.15', 0.15)).toBe(0.15);
    expect(parseMarketplaceFeeRate('15', 0.15)).toBe(0.15);
    expect(parseMarketplaceFeeRate('15%', 0.15)).toBe(0.15);
    expect(parseMarketplaceFeeRate('abc', 0.15)).toBe(0.15);
    expect(parseMarketplaceFeeRate('-1', 0.15)).toBe(0);
    expect(parseMarketplaceFeeRate('200', 0.15)).toBe(1);
  });

  it('uses payload.service as marketplace_fee (and charges it as an item)', async () => {
    const configService = {
      getOrThrow: jest.fn((key: string) => {
        if (key === 'API_URL') return 'https://api.local';
        throw new Error(`Missing ${key}`);
      }),
      get: jest.fn((key: string, defaultValue?: string) => {
        if (key === 'MERCADOPAGO_MARKETPLACE_FEE') return '0.5';
        return defaultValue;
      }),
    } as any;

    const accountsRepository = {
      findByUserId: jest.fn().mockResolvedValue({
        id: 'acc_1',
        accessToken: 'token',
        tokenExpiration: new Date(Date.now() + 60_000),
      }),
    } as any;

    const processor = new MercadoPagoProcessor(configService, accountsRepository);

    await processor.pay({
      userId: 'u1',
      activityId: 'a1',
      activityOwnerId: 'owner_1',
      organizationId: 'org_1',
      subtotal: 100,
      service: 15,
      total: 115,
      currency: 'ARS',
      externalReference: 'ref_1',
      items: [
        {
          id: 's1',
          title: 'Ticket',
          quantity: 1,
          unitPrice: 100,
          currency: 'ARS',
        },
      ],
    });

    const body = createPreferenceMock.mock.calls[0][0].body;
    expect(body.marketplace_fee).toBe(15);
    expect(body.items).toHaveLength(2);
    expect(body.items[1]).toMatchObject({
      id: 'service_fee',
      quantity: 1,
      unit_price: 15,
    });
  });

  it('falls back to config fee rate when payload.service is 0', async () => {
    const configService = {
      getOrThrow: jest.fn((key: string) => {
        if (key === 'API_URL') return 'https://api.local';
        throw new Error(`Missing ${key}`);
      }),
      get: jest.fn((key: string, defaultValue?: string) => {
        if (key === 'MERCADOPAGO_MARKETPLACE_FEE') return '20';
        return defaultValue;
      }),
    } as any;

    const accountsRepository = {
      findByUserId: jest.fn().mockResolvedValue({
        id: 'acc_1',
        accessToken: 'token',
        tokenExpiration: new Date(Date.now() + 60_000),
      }),
    } as any;

    const processor = new MercadoPagoProcessor(configService, accountsRepository);

    await processor.pay({
      userId: 'u1',
      activityId: 'a1',
      activityOwnerId: 'owner_1',
      organizationId: 'org_1',
      subtotal: 100,
      service: 0,
      total: 100,
      currency: 'ARS',
      externalReference: 'ref_1',
      items: [
        {
          id: 's1',
          title: 'Ticket',
          quantity: 1,
          unitPrice: 100,
          currency: 'ARS',
        },
      ],
    });

    const body = createPreferenceMock.mock.calls[0][0].body;
    expect(body.marketplace_fee).toBe(20);
    expect(body.items).toHaveLength(2);
    expect(body.items[1]).toMatchObject({
      id: 'service_fee',
      quantity: 1,
      unit_price: 20,
    });
  });
});

