const express = require("express");
const fs = require("fs");
const path = require("path");
const cors = require("cors");
const bodyParser = require("body-parser");
const { Parser } = require("json2csv");

const app = express();
const PORT = 4000;

app.use(cors());
app.use(bodyParser.json());

const dataDir = path.join(__dirname, "data");
if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir);

function formPath(id){ return path.join(dataDir, `${id}.json`); }
function respPath(id){ return path.join(dataDir, `${id}_responses.json`); }

// Create form
app.post("/api/forms", (req,res)=>{
  const form = req.body || {};
  form.id = Date.now().toString();
  form.createdAt = new Date().toISOString();
  fs.writeFileSync(formPath(form.id), JSON.stringify(form, null, 2));
  res.json({ success:true, id: form.id });
});

// List forms
app.get("/api/forms", (req,res)=>{
  const files = fs.readdirSync(dataDir).filter(f => f.endsWith(".json") && !f.endsWith("_responses.json"));
  const items = files.map(f => {
    const obj = JSON.parse(fs.readFileSync(path.join(dataDir, f)));
    return { id: obj.id, title: obj.title || "(untitled)", type: obj.type || "form", createdAt: obj.createdAt };
  }).sort((a,b)=> (b.createdAt || "").localeCompare(a.createdAt || ""));
  res.json(items);
});

// Get form
app.get("/api/forms/:id", (req,res)=>{
  const f = formPath(req.params.id);
  if(!fs.existsSync(f)) return res.status(404).json({error:"Not found"});
  res.json(JSON.parse(fs.readFileSync(f)));
});

// Submit response
app.post("/api/forms/:id/responses", (req,res)=>{
  const rpath = respPath(req.params.id);
  const payload = req.body || {};
  let arr = [];
  if (fs.existsSync(rpath)) arr = JSON.parse(fs.readFileSync(rpath));
  payload.submittedAt = new Date().toISOString();
  arr.push(payload);
  fs.writeFileSync(rpath, JSON.stringify(arr, null, 2));
  res.json({success:true});
});

// Responses JSON or CSV
function sendResponsesJSON(id, res){
  const rpath = respPath(id);
  if (!fs.existsSync(rpath)) return res.json([]);
  return res.json(JSON.parse(fs.readFileSync(rpath)));
}
function sendResponsesCSV(id, res){
  const rpath = respPath(id);
  if (!fs.existsSync(rpath)) return res.status(404).send("No responses");
  const data = JSON.parse(fs.readFileSync(rpath));
  try{
    const parser = new Parser();
    const csv = parser.parse(data);
    res.header("Content-Type", "text/csv");
    res.attachment("responses.csv");
    return res.send(csv);
  } catch(e){
    return res.status(500).send("CSV generation failed: " + e.message);
  }
}

app.get("/api/forms/:id/responses", (req,res)=>{
  const wantsCSV = req.query.format === "csv" || (req.headers.accept||"").includes("text/csv");
  if (wantsCSV) return sendResponsesCSV(req.params.id, res);
  return sendResponsesJSON(req.params.id, res);
});
app.get("/api/forms/:id/responses.csv", (req,res)=> sendResponsesCSV(req.params.id, res));

// Analytics
app.get("/api/forms/:id/analytics", (req,res)=>{
  const fpath = formPath(req.params.id);
  const rpath = respPath(req.params.id);
  if (!fs.existsSync(fpath)) return res.status(404).json({error:"Form not found"});
  const form = JSON.parse(fs.readFileSync(fpath));
  const responses = fs.existsSync(rpath) ? JSON.parse(fs.readFileSync(rpath)) : [];
  const result = { formId: form.id, title: form.title, totalResponses: responses.length, questions: [] };

  for (let qi=0; qi<form.questions.length; qi++){
    const q = form.questions[qi];
    const item = { index: qi, prompt: q.prompt, type: q.type, required: !!q.required };
    if (q.type === "single_choice" || q.type === "multiple_choice"){
      const counts = {};
      (q.options || []).forEach(o => counts[o] = 0);
      for (const r of responses){
        const ans = r.answers && r.answers[qi];
        if (!ans) continue;
        if (q.type === "single_choice"){
          counts[ans] = (counts[ans] || 0) + 1;
        } else if (Array.isArray(ans)){
          ans.forEach(a => counts[a] = (counts[a] || 0) + 1);
        }
      }
      item.counts = counts;
    } else if (q.type === "rating"){
      const counts = { "1":0,"2":0,"3":0,"4":0,"5":0 };
      for (const r of responses){
        const ans = r.answers && r.answers[qi];
        if (ans) counts[String(ans)] = (counts[String(ans)]||0)+1;
      }
      item.counts = counts;
    } else {
      let filled = 0;
      for (const r of responses){
        const ans = r.answers && r.answers[qi];
        if (ans && String(ans).trim()!=="") filled++;
      }
      item.filled = filled;
    }
    result.questions.push(item);
  }
  res.json(result);
});

app.get("/", (req, res) => {
  res.send("✅ Server is alive! Use /api/forms or /api/polls");
});


app.listen(PORT, ()=> console.log(`Server running at http://localhost:${PORT}`));
