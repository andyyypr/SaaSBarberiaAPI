const express = require("express");
require("dotenv").config();

const app = express();
const port = process.env.PORT;

// Middleware para leer JSON
app.use(express.json());

// JSON parser: aceptar content-types que contengan "json" y capturar rawBody
app.use(
  express.json({
    type: (req) => {
      const ct = (req.headers["content-type"] || "").toLowerCase();
      return ct.indexOf("json") !== -1;
    },
    verify: (req, res, buf) => {
      try {
        req.rawBody = buf.toString();
      } catch (e) {
        req.rawBody = undefined;
      }
    },
  })
);
// Parse text bodies (algunos clientes envían JSON con Content-Type: text/plain)
app.use(express.text({ type: "text/*" }));
// Parse URL-encoded bodies (form submissions)
app.use(express.urlencoded({ extended: true }));

// Importar Rutas
const loguinRoutes = require("./routes/loguinRoutes.js");

// Rutas Base
app.use("/api/loguin", loguinRoutes);

//Ruta de Prueba
app.get("/", (req, res) => {
  res.json({ message: "API funcionando 🚀" });
});

//Levantar servidor
app.listen(port, () => {
  console.log(`Servidor corriendo en http://localhost:${port}`);
});
