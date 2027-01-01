import app from "./app";
import config from "./config";
import { initDB } from "./db";

const main = () => {
  initDB();

  app.listen(config.port, "0.0.0.0", () => {
    console.log(`Example app listening on port ${config.port}`);
  });
};

main();
