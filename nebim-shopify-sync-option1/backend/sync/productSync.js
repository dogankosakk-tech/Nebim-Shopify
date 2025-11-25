const logger = require("../services/logger");
const { fetchNebimProducts } = require("../services/dbNebim");
const { getMysqlPool } = require("../services/dbMysql");
const { upsertProductFromNebim } = require("../services/shopifyService");
const { generateDescription } = require("../services/aiService");

async function syncProducts(){
  logger.info("Product sync started");
  const rows = await fetchNebimProducts();
  const pool = getMysqlPool();

  for (const row of rows){
    try{
      const desc = await generateDescription(row);
      const product = await upsertProductFromNebim({ ...row, DETAY: desc });

      await pool.execute(
        `INSERT INTO product_mappings (nebim_barcode, nebim_code, shopify_product_id, last_sync)
         VALUES (?,?,?,NOW())
         ON DUPLICATE KEY UPDATE shopify_product_id=VALUES(shopify_product_id), last_sync=NOW()`,
        [ String(row.BARKOD), row.URUN_KODU, product.id ]
      );
    }catch(e){
      logger.error("Product sync row failed: " + e.message);
      await pool.execute(
        "INSERT INTO sync_logs (type, ref, level, message, created_at) VALUES (?,?,?,?,NOW())",
        ["product", String(row.BARKOD), "error", e.message]
      );
    }
  }

  await pool.execute(
    `INSERT INTO sync_state (key_name, last_sync)
     VALUES ('products', NOW())
     ON DUPLICATE KEY UPDATE last_sync=NOW()`
  );

  logger.info("Product sync completed");
}

module.exports = { syncProducts };