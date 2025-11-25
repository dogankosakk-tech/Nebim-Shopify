const router = require("express").Router();
const { getMysqlPool } = require("../services/dbMysql");

router.get("/system", async (req,res)=>{
  try{
    const pool = getMysqlPool();
    const [state] = await pool.query("SELECT key_name,last_sync FROM sync_state");
    const [errors] = await pool.query("SELECT * FROM sync_logs WHERE level='error' ORDER BY created_at DESC LIMIT 50");
    res.json({ state, errors });
  }catch(e){
    res.status(500).json({ ok:false, error:e.message });
  }
});

router.get("/products", async (req,res)=>{
  try{
    const pool = getMysqlPool();
    const [rows] = await pool.query("SELECT * FROM product_mappings ORDER BY last_sync DESC LIMIT 200");
    res.json(rows);
  }catch(e){
    res.status(500).json({ ok:false, error:e.message });
  }
});

module.exports = router;