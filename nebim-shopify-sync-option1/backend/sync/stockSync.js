const logger = require("../services/logger");
const { fetchNebimProducts } = require("../services/dbNebim");
const { getMysqlPool } = require("../services/dbMysql");

async function syncStocks(){
  logger.info("Stock sync started");
  const rows = await fetchNebimProducts();
  const pool = getMysqlPool();

  for (const row of rows){
    try{
      await pool.execute(
        "INSERT INTO stock_cache (nebim_barcode, nebim_code, qty, updated_at) VALUES (?,?,?,NOW()) ON DUPLICATE KEY UPDATE qty=VALUES(qty), updated_at=NOW()",
        [ String(row.BARKOD), row.URUN_KODU, row.STOK || 0 ]
      );
    }catch(e){
      logger.error("Stock cache write failed: " + e.message);
    }
  }

  await pool.execute(
    `INSERT INTO sync_state (key_name, last_sync)
     VALUES ('stocks', NOW())
     ON DUPLICATE KEY UPDATE last_sync=NOW()`
  );

  logger.info("Stock sync completed");
}

module.exports = { syncStocks };