export class Transaction {
  payer: string;
  points: number;
  timestamp: Date;

  constructor(payer: string, points: number, timestamp: Date) {
    this.payer = payer;
    this.points = points;
    this.timestamp = timestamp;
  }
}

