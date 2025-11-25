const router = require("express").Router();
const { fetchNebimProducts } = require("../services/dbNebim");
const { generateDescription } = require("../services/aiService");

router.post("/regenerate/:code", async (req,res)=>{
  const code = req.params.code;
  try{
    const rows = await fetchNebimProducts();
    const row = rows.find(r => r.URUN_KODU === code);
    if (!row) return res.status(404).json({ ok:false, error:"not_found" });
    const desc = await generateDescription(row);
    res.json({ ok:true, description: desc });
  }catch(e){
    res.status(500).json({ ok:false, error:e.message });
  }
});

module.exports = router;