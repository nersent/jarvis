import { runApp } from "./app";

const PROCESS_START_TIME = Date.now();

process.on("exit", () => {
  const runTime = Date.now() - PROCESS_START_TIME;
  console.log(`Process exited after ${runTime / 1000} seconds`);
});

process.on("uncaughtException", (err) => {
  console.log("Caught exception", err);
  process.exit(1);
});

process.on("unhandledRejection", (reason, p) => {
  console.log("Unhandled Rejection at: Promise ", p, " reason: ", reason);
  process.exit(1);
});

runApp();
