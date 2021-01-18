// Require express and body-parser
import express from "express";
import {exec} from "child_process";

exec("lt --port 3000 --subdomain mempooltunel2", (error, stdout, stderr) => {
});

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
  await initApis();
  subscribePendingTx();
  subscribePrices();
  // Start express on the defined port
  app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
}

main();
