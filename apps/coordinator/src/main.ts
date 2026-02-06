import { NestFactory } from "@nestjs/core";
import { AppModule } from "./app.module";
import * as dotenv from "dotenv";

/**
 * Application bootstrap
 */
async function bootstrap() {
  /**
   * Load environment variables
   * Must happen BEFORE app creation
   */
  dotenv.config();

  const app = await NestFactory.create(AppModule);

  /**
   * Enable JSON body parsing
   */
  app.enableCors();

  const port = process.env.PORT || 3000;
  

  await app.listen(port);

  console.log(`Coordinator backend running on port ${port}`);
}

bootstrap();
