import { BadRequestException } from '@nestjs/common';
import { SellableType } from '@prisma/client';
import { SellableStockService } from './sellable-stock.service';

describe('SellableStockService', () => {
  const now = new Date('2026-04-20T12:00:00.000Z');
  let service: SellableStockService;

  beforeEach(() => {
    jest.useFakeTimers().setSystemTime(now);
    service = new SellableStockService();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('decrements schedule slot capacity for access items when future schedule slots exist', async () => {
    const tx = buildTransactionClient({
      sellable: {
        type: SellableType.access,
      },
      futureScheduleSlotCount: 1,
      scheduleSlot: {
        availableOccupancy: 3,
      },
    });

    const result = await service.reserveStock(
      [{ sellableId: 'sellable-1', scheduleSlotId: 'slot-1', quantity: 2 }],
      tx,
    );

    expect(result).toEqual([
      { sellableId: 'sellable-1', quantity: 2, unitPrice: 1000 },
    ]);
    expect(tx.scheduleSlot.updateMany).toHaveBeenCalledWith({
      where: {
        id: 'slot-1',
        availableOccupancy: { gte: 2 },
        isActive: true,
        startDate: { gt: now },
        schedule: {
          activityId: 'activity-1',
        },
      },
      data: {
        availableOccupancy: {
          decrement: 2,
        },
      },
    });
    expect(tx.sellable.updateMany).not.toHaveBeenCalled();
  });

  it('leaves scheduled access stock open when no checkout slot is selected', async () => {
    const tx = buildTransactionClient({
      sellable: {
        type: SellableType.access,
      },
      futureScheduleSlotCount: 1,
    });

    const result = await service.reserveStock(
      [{ sellableId: 'sellable-1', quantity: 1 }],
      tx,
    );

    expect(result).toEqual([
      { sellableId: 'sellable-1', quantity: 1, unitPrice: 1000 },
    ]);
    expect(tx.scheduleSlot.updateMany).not.toHaveBeenCalled();
    expect(tx.sellable.updateMany).not.toHaveBeenCalled();
  });

  it('rejects checkout schedule selection for packs', async () => {
    const tx = buildTransactionClient({
      sellable: {
        type: SellableType.access,
        step: 4,
      },
      futureScheduleSlotCount: 1,
      scheduleSlot: {
        availableOccupancy: 10,
      },
    });

    await expect(
      service.reserveStock(
        [{ sellableId: 'sellable-1', scheduleSlotId: 'slot-1', quantity: 4 }],
        tx,
      ),
    ).rejects.toThrow(BadRequestException);

    expect(tx.scheduleSlot.updateMany).not.toHaveBeenCalled();
    expect(tx.sellable.updateMany).not.toHaveBeenCalled();
  });

  it('decrements sellable stock for access items when no future schedule slots exist', async () => {
    const tx = buildTransactionClient({
      sellable: {
        type: SellableType.access,
      },
      futureScheduleSlotCount: 0,
    });

    await service.reserveStock([{ sellableId: 'sellable-1', quantity: 2 }], tx);

    expect(tx.sellable.updateMany).toHaveBeenCalledWith({
      where: {
        id: 'sellable-1',
        availableAmount: { gte: 2 },
      },
      data: {
        availableAmount: { decrement: 2 },
      },
    });
    expect(tx.scheduleSlot.updateMany).not.toHaveBeenCalled();
  });

  it('aggregates duplicate sellable stock updates in one write', async () => {
    const tx = buildTransactionClient({
      sellable: {
        type: SellableType.merch,
      },
      futureScheduleSlotCount: 0,
    });

    await service.reserveStock(
      [
        { sellableId: 'sellable-1', quantity: 1 },
        { sellableId: 'sellable-1', quantity: 1 },
        { sellableId: 'sellable-1', quantity: 2 },
      ],
      tx,
    );

    expect(tx.sellable.updateMany).toHaveBeenCalledTimes(1);
    expect(tx.sellable.updateMany).toHaveBeenCalledWith({
      where: {
        id: 'sellable-1',
        availableAmount: { gte: 4 },
      },
      data: {
        availableAmount: { decrement: 4 },
      },
    });
  });
});

function buildTransactionClient(params: {
  sellable?: Partial<{
    id: string;
    price: number;
    availableAmount: number;
    name: string;
    type: SellableType;
    activityId: string;
    step: number;
  }>;
  scheduleSlot?: Partial<{
    id: string;
    startDate: Date;
    availableOccupancy: number;
    isActive: boolean;
    schedule: {
      activityId: string;
    };
  }>;
  futureScheduleSlotCount: number;
}) {
  const sellable = {
    id: 'sellable-1',
    price: 1000,
    availableAmount: 10,
    name: 'Entrada general',
    type: SellableType.access,
    activityId: 'activity-1',
    step: 1,
    ...params.sellable,
  };
  const scheduleSlot = {
    id: 'slot-1',
    startDate: new Date('2026-04-21T12:00:00.000Z'),
    availableOccupancy: 10,
    isActive: true,
    schedule: {
      activityId: 'activity-1',
    },
    ...params.scheduleSlot,
  };

  return {
    sellable: {
      findMany: jest.fn().mockResolvedValue([sellable]),
      updateMany: jest.fn().mockResolvedValue({ count: 1 }),
    },
    scheduleSlot: {
      findMany: jest.fn().mockImplementation((args) => {
        if (args?.where?.id?.in) {
          return Promise.resolve([scheduleSlot]);
        }

        return Promise.resolve(
          params.futureScheduleSlotCount > 0
            ? Array.from({ length: params.futureScheduleSlotCount }, () => ({
                schedule: {
                  activityId: 'activity-1',
                },
              }))
            : [],
        );
      }),
      updateMany: jest.fn().mockResolvedValue({ count: 1 }),
    },
  } as any;
}
