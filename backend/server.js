import express from "express";
import cors from "cors";

const app = express();
app.use(cors());
app.use(express.json({ limit: "4mb" }));

const SENHA_ADMIN = process.env.SENHA_ADMIN || "MUDE-ESTA-SENHA-AGORA";
const PIX_PADRAO = {
  chave: "SUA_CHAVE_PIX_AQUI",
  titular: "Responsavel pela campanha"
};

let estado = {
  pix: { ...PIX_PADRAO },
  entregas: []
};

function exigirAdmin(req, res, next) {
  const auth = req.headers.authorization || "";
  if (auth !== Bearer ${SENHA_ADMIN}) {
    return res.status(401).json({ erro: "Senha incorreta ou não autorizada." });
  }
  next();
}

app.get("/api/estado", (req, res) => {
  res.json(estado);
});

app.post("/api/pix", exigirAdmin, (req, res) => {
  const chave = String(req.body?.chave || "").trim();
  const titular = String(req.body?.titular || "Recebedor reserva").trim();
  if (!chave) return res.status(400).json({ erro: "Informe a chave Pix." });
  estado.pix = { chave, titular };
  res.json({ ok: true, pix: estado.pix });
});

app.post("/api/pix/restaurar", exigirAdmin, (req, res) => {
  estado.pix = { ...PIX_PADRAO };
  res.json({ ok: true, pix: estado.pix });
});

app.post("/api/entregas", exigirAdmin, (req, res) => {
  const { foto, data, legenda } = req.body || {};
  if (!foto) return res.status(400).json({ erro: "Foto obrigatória." });
  estado.entregas.unshift({
    id: Date.now().toString(),
    foto,
    data: data || "Hoje",
    legenda: String(legenda || "Entrega realizada").trim()
  });
  res.status(201).json({ ok: true });
});

app.delete("/api/entregas", exigirAdmin, (req, res) => {
  estado.entregas = [];
  res.json({ ok: true });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(Backend rodando em http://localhost:${PORT}));