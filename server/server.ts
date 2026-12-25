import { Scalar } from "@scalar/express-api-reference";
import express from "express";
import path from "path";
import swaggerJsdoc from "swagger-jsdoc";

const app = express();
const port = 8080;

const clientDist = path.resolve(import.meta.dir, "../client/dist");
app.use(express.static(clientDist));

const options = {
  definition: {
    openapi: "3.0.0",
    info: {
      title: "DoTrain",
      version: "1.0.0",
    },
  },
  apis: ["./src/routes*.js"], // files containing annotations as above
};

const openapiSpecification = swaggerJsdoc(options);
app.get("/openapi.json", (_req, res) => {
  res.json(openapiSpecification);
});

app.use(
  "/reference",
  Scalar({
    // Put your OpenAPI url here:
    url: "/openapi.json",
  }),
);

app.get("/api/hello", (req, res) => {
  res.send({ message: "Hello World!", method: "GET" });
});

app.put("/api/hello", (req, res) => {
  res.send({ message: "Hello World!", method: "PUT" });
});

app.get("/api/hello/:name", (req, res) => {
  const name = req.params.name;
  res.send(`Hello ${name}!`);
});

app.listen(port, () => {
  console.log(`Listening on port ${port}...`);
});
