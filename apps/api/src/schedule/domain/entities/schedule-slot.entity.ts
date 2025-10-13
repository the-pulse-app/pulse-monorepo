export class ScheduleSlot {
  constructor(
    public readonly id: string,
    public readonly scheduleId: string,
    public readonly startDate: Date,
    public readonly endDate: Date,
    public readonly maxOccupancy: number,
    public readonly availableOccupancy: number,
    public readonly isActive: boolean = true,
    public readonly createdAt?: Date,
    public readonly updatedAt?: Date,
  ) {}

  static create(
    id: string,
    scheduleId: string,
    startDate: Date,
    endDate: Date,
    maxOccupancy: number,
    availableOccupancy: number,
    isActive: boolean = true,
  ): ScheduleSlot {
    return new ScheduleSlot(
      id,
      scheduleId,
      startDate,
      endDate,
      maxOccupancy,
      availableOccupancy,
      isActive,
    );
  }

  getDuration(): number {
    return this.endDate.getTime() - this.startDate.getTime();
  }

  getDurationInHours(): number {
    return this.getDuration() / (1000 * 60 * 60);
  }

  getDurationInMinutes(): number {
    return this.getDuration() / (1000 * 60);
  }

  isOverlapping(other: ScheduleSlot): boolean {
    return this.startDate < other.endDate && this.endDate > other.startDate;
  }

  isInPast(): boolean {
    return this.endDate < new Date();
  }

  isInFuture(): boolean {
    return this.startDate > new Date();
  }

  isCurrentlyActive(): boolean {
    const now = new Date();
    return this.startDate <= now && now <= this.endDate && this.isActive;
  }

  canBeModified(): boolean {
    // Slots can only be modified if they haven't started yet
    return this.startDate > new Date();
  }

  hasAvailableSpots(): boolean {
    return this.availableOccupancy > 0;
  }

  isFull(): boolean {
    return this.availableOccupancy <= 0;
  }

  getOccupancyPercentage(): number {
    if (this.maxOccupancy === 0) return 0;
    const occupied = this.maxOccupancy - this.availableOccupancy;
    return (occupied / this.maxOccupancy) * 100;
  }

  canAccommodate(quantity: number): boolean {
    return this.availableOccupancy >= quantity;
  }
}
