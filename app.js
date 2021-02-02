import express from "express";
import bodyParser from "body-parser";
import { exec } from "child_process";
import { initWallets } from "./src/wallets.js";
import { subscribePrices } from "./src/subscribePrices.js";
import { initApis } from "./src/web3api.js";
import { processTrade } from "./src/processTrade.js";
import { subscribePendingTx } from "./src/subscribePendingTx.js";
import { initContracts } from "./src/contracts/initContracts.js";

exec("lt --port 3000 --subdomain mempooltunel2", (error, stdout, stderr) => {});

const app = express();
const PORT = 3000;
app.use(bodyParser.json());

app.post("/hook", async (req, res) => {
  try {
    processTrade(req);
    res.status(200).end();
  } catch (error) {
    console.log(error);
    res.status(200).end();
  }
});

const main = async () => {
  console.log("letsgo");
  console.log("");
  initApis();
  initWallets();
  initContracts();
  subscribePendingTx();
  subscribePrices();
  // Start express on the defined port
  app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
};

main();
