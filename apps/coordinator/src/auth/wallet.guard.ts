import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from "@nestjs/common";
import { ethers } from "ethers";
import type { Request } from "express";

/**
 * WalletGuard
 *
 * Authenticates users using Ethereum wallet signatures.
 * This guard ensures that the caller actually owns
 * the wallet address they claim.
 */
@Injectable()
export class WalletGuard implements CanActivate {
  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<Request>();

    const address = request.headers["x-wallet-address"] as string;
    const signature = request.headers["x-wallet-signature"] as string;
    const message = request.headers["x-wallet-message"] as string;

    if (!address || !signature || !message) {
      throw new UnauthorizedException("Missing wallet authentication headers");
    }

    let recoveredAddress: string;

    try {
      recoveredAddress = ethers.verifyMessage(message, signature);
    } catch {
      throw new UnauthorizedException("Invalid wallet signature");
    }

    if (recoveredAddress.toLowerCase() !== address.toLowerCase()) {
      throw new UnauthorizedException("Wallet address mismatch");
    }

    /**
     * Attach wallet identity to request
     * so controllers/services can use it
     */
    const recovered = ethers.verifyMessage(message, signature);



// ✅ make wallet address available downstream
    (request as any).walletAddress = recovered.toLowerCase();

return true;
  }
}
