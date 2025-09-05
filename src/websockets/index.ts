import { ServerResponse, Server, IncomingMessage } from "http";
import socketio, { Socket } from "socket.io";
import GameService, { GameEvent } from "./GameService";

export class SocketService {
  private io;
  private gameService: GameService;
  constructor(server: Server<typeof IncomingMessage, typeof ServerResponse>) {
    this.io = new socketio.Server(server, {
      cors: { origin: "*" },
    });
    this.gameService = new GameService();
  }

  public registerEvents() {
    this.io.on("connection", (socket: Socket) => {
      // startGane
      console.log("New User Connected!", socket.id);

      socket.on(
        GameEvent.PLACE_BET,
        (data: { userName: string; bet: number; roundId: number }) => {
          try {
            const res = this.gameService.addBet(
              data.userName,
              data.bet,
              data.roundId
            );
            socket.emit(GameEvent.BET_PLACED, {
              success: true,
              roundId: Number,
            });
          } catch (error) {
            console.log("Error while placing bet", error);
            socket.emit(GameEvent.BET_ERR, { success: true });
          }
        }
      );

      socket.on(
        GameEvent.CASHOUT,
        (data: { roundId: number; multiplier: number; userName: string }) => {
          try {
            const totalWin = this.gameService.cashout(
              data.userName,
              data.multiplier,
              data.roundId
            );
            socket.emit("cashoutSuccess", { win: totalWin });
          } catch (error) {
            console.log("Error while cashing out");
            socket.emit("cashoutError", { message: "CashoutError" });
          }
        }
      );
      socket.on("disconnect", () => {
        console.log("user disconnected", socket.id);
      });
    });

    this.gameService.startLoop(this.io);
  }
}

/**
 * 1. Game Starts in every 5 seconds- gameserver sends wait event
 * 2. Game receives bets and users join that room
 * 3. After 5 seconds game starts sending multipliers
 * 4. In between that users an cash out
 * 5. Server should store users aligned on game (placed bets)
 * 6. Server omits
 */
