require("dotenv").config();
const express = require("express");
const cors = require("cors");
const app = express();
app.use(cors());
app.use(express.json({limit:"30kb"}));

app.get("/health", (_req,res) => res.json({ok:true, service:"ReparaAI API"}));

app.post("/api/diagnose", async (req,res) => {
  const {brand, model, issue, started} = req.body || {};
  if (![brand,model,issue,started].every(v => typeof v === "string") || !model.trim() || !issue.trim()) {
    return res.status(400).json({error:"Informe marca, modelo, descrição do problema e quando começou."});
  }
  if (!process.env.OPENAI_API_KEY) return res.status(503).json({error:"A IA ainda não foi configurada. O responsável pelo projeto precisa adicionar a chave de API no servidor."});
  try {
    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method:"POST",
      headers:{"Authorization":`Bearer ${process.env.OPENAI_API_KEY}`,"Content-Type":"application/json"},
      body:JSON.stringify({
        model:"gpt-4o-mini",
        temperature:0.3,
        messages:[
          {role:"system",content:"Você é o assistente ReparaAI. Responda em português brasileiro. Faça triagem informativa de problemas de celulares, apresente 2 a 4 causas possíveis sem afirmar certeza, faça perguntas se faltarem dados, indique apenas verificações externas e seguras. Nunca instrua a abrir o aparelho, manipular bateria, componentes energizados, soldar ou contornar proteções. Oriente procurar assistência quando necessário. Termine lembrando que não substitui diagnóstico presencial."},
          {role:"user",content:`Marca: ${brand}\nModelo: ${model}\nQuando começou: ${started}\nProblema: ${issue}`}
        ]
      })
    });
    const data = await response.json();
    if (!response.ok) return res.status(502).json({error:data.error?.message || "Falha no serviço de IA."});
    res.json({result:data.choices?.[0]?.message?.content || "Não foi possível gerar uma análise."});
  } catch (err) {
    console.error(err);
    res.status(500).json({error:"Erro interno ao consultar a IA."});
  }
});

const port = process.env.PORT || 3000;
app.listen(port, "0.0.0.0", () => console.log(`ReparaAI API rodando na porta ${port}`));
