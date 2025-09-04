import { Server } from "socket.io";

export enum GameState {
  WAITING = "WAITING",
  RUNNING = "RUNNING",
  ENDED = "ENDED",
}

export enum GameEvent {
  MULTIPLIER = "multiplier",
  WAITING = "waiting",
  ENDED = "ended",
  BET_PLACED = "betPlaced",
  PLACE_BET = "placeBet",
  BET_ERR = "betError",
  CASHOUT = "cashout",
}

class GameService {
  private state: GameState = GameState.WAITING;
  private bets: { userName: string; bet: number }[] = [];
  private roundId: number = 0;

  private wait(ms: number) {
    return new Promise((res) => setTimeout(res, ms));
  }

  private generateMultipliers(crashPoint: number): number[] {
    const muls: number[] = [];
    let current = 1;

    while (true) {
      const factor = 0.01 + Math.random() * 0.05; // 1–5% growth
      const next = current + current * factor;

      // stop if next exceeds crashPoint
      if (next >= crashPoint) {
        break;
      }

      current = next;
      muls.push(Number(current.toFixed(2)));
    }

    // ensure the last tick is exactly the crashPoint
    muls.push(Number(crashPoint.toFixed(2)));

    return muls;
  }

  public addBet(userName: string, bet: number, roundId: number) {
    if (this.state !== GameState.WAITING || this.roundId !== roundId) {
      throw new Error(`Bets closed for round ${roundId}`);
    }
    this.bets.push({ userName, bet });
  }

  public cashout(userName: string, multiplier: number, roundId: number) {
    if (this.state !== GameState.RUNNING || this.roundId !== roundId) {
      throw new Error(`Round already closed`);
    }
    const betAmt = this.bets.find((b) => b.userName === userName);
    if (!betAmt) throw new Error("No bet found for user!");
    const winAmt = betAmt!.bet * multiplier;
    console.log("User", userName, "Cashed out at", multiplier, "Won", winAmt);
    return winAmt;
  }
  public async startLoop(io: Server) {
    while (true) {
      this.roundId++;
      this.state = GameState.WAITING;
      this.bets = [];

      io.emit(GameEvent.WAITING, { roundId: this.roundId, countdown: 5 });

      await this.wait(5000); // collect bets

      const crashPoint = Number((Math.random() * 10).toFixed(2));
      const multipliers = this.generateMultipliers(crashPoint);

      this.state = GameState.RUNNING;
      for (const mul of multipliers) {
        io.emit(GameEvent.MULTIPLIER, { roundId: this.roundId, mul });

        await this.wait(100); // 100ms tick
      }

      this.state = GameState.ENDED;
      io.emit(GameEvent.ENDED, { roundId: this.roundId, crashPoint });
      await this.wait(1000); // short gap before next round
    }
  }
}
export default GameService;
