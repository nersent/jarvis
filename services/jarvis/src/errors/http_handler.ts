import { Catch, ArgumentsHost, HttpException } from "@nestjs/common";
import { BaseExceptionFilter } from "@nestjs/core";
import { FastifyReply } from "fastify";

@Catch()
export class HttpExceptionHandler extends BaseExceptionFilter {
  public override catch(error: Error, host: ArgumentsHost): void {
    const res = host.switchToHttp().getResponse<FastifyReply>();

    if (error instanceof HttpException) {
      const errorRes = error.getResponse();

      res.status(error.getStatus()).send({
        status: "error",
        message:
          typeof errorRes === "string"
            ? errorRes
            : (errorRes as Record<string, any>)["message"],
      });
      return;
    }

    console.error(error);
    process.exit(1);
  }
}
