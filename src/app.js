const express = require("express");
const routes = require("./routes");
const { log } = require("./logger");

const app = express();
app.use(express.json());
app.use(routes);

const PORT = 3000;

app.listen(PORT, () => {
  log("info", "Server started", { port: PORT });
});
