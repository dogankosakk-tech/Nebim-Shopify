const sql = require("mssql");
const logger = require("./logger");

let pool;

async function getNebimPool(){
  if (pool) return pool;
  const cfg = {
    user: process.env.NEBIM_SQL_USER,
    password: process.env.NEBIM_SQL_PASS,
    server: process.env.NEBIM_SQL_HOST,
    database: process.env.NEBIM_SQL_DB,
    options: {
      encrypt: false,
      trustServerCertificate: true
    }
  };
  pool = await sql.connect(cfg);
  logger.info("Connected to Nebim MSSQL");
  return pool;
}

async function fetchNebimProducts(){
  const p = await getNebimPool();
  const q = `
    SELECT
      Barcode AS BARKOD,
      ProductCode AS URUN_KODU,
      ProductAtt07Desc AS MARKA,
      CinsiENG AS TUR,
      ColorENG AS RENK,
      ProductAtt04Desc AS BEDEN,
      IcerikENG AS DETAY,
      Inventory AS STOK,
      IlkFiyat AS ILK_FIYAT,
      Price AS FIYAT,
      FiyatBelirlemeTarihi,
      AcilisTarihi
    FROM dbo.DmProducts
  `;
  const res = await p.request().query(q);
  return res.recordset || [];
}

module.exports = { getNebimPool, fetchNebimProducts };