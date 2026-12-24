import express from "express";
import path from 'path';

const app = express();
const port = 8080;

const clientDist = path.resolve(import.meta.dir, "../client/dist");
app.use(express.static(clientDist));

app.get("/api/hello", (req, res) => {
  res.send({ message: "Hello World!", method: 'GET' });
});

app.put("/api/hello", (req, res) => {
  res.send({ message: "Hello World!", method: 'PUT' });
});

app.get("/api/hello/:name", (req, res) => {
    const name = req.params.name;
    res.send(`Hello ${name}!`);
})

app.listen(port, () => {
  console.log(`Listening on port ${port}...`);
});