const router = require("express").Router();
const { fetchNebimProducts } = require("../services/dbNebim");

router.get("/", async (req,res)=>{
  try{
    const rows = await fetchNebimProducts();
    res.json(rows);
  }catch(e){
    res.status(500).json({ ok:false, error: e.message });
  }
});

module.exports = router;