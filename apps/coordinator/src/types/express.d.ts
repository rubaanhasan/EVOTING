import "express";

declare module "express" {
  export interface Request {
    wallet?: {
      address: string;
    };
  }
}
