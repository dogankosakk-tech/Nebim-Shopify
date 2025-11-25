require("dotenv").config();
const express = require("express");
const cors = require("cors");
const fs = require("fs");
const path = require("path");

const logger = require("./services/logger");
const { syncProducts } = require("./sync/productSync");
const { syncStocks } = require("./sync/stockSync");
const productRoutes = require("./routes/products");
const reportRoutes = require("./routes/reports");
const aiRoutes = require("./routes/ai");

const app = express();

// ensure logs dir
if (!fs.existsSync("logs")) fs.mkdirSync("logs");

// middlewares
app.use(cors({ origin: true, credentials: true }));
app.use(express.json({ limit: "10mb" }));

// simple request logger
app.use((req,res,next)=>{
  logger.info(`${req.method} ${req.url}`);
  next();
});

// health
app.get("/api/health", (req,res)=>res.json({ ok:true, ts:new Date().toISOString() }));

// routes (no auth)
app.use("/api/products", productRoutes);
app.use("/api/reports", reportRoutes);
app.use("/api/ai", aiRoutes);

// manual sync triggers
app.post("/api/sync/products", async (req,res)=>{
  try{
    await syncProducts();
    res.json({ ok:true });
  }catch(err){
    logger.error("Product sync error", err);
    res.status(500).json({ ok:false, error: err.message });
  }
});

app.post("/api/sync/stocks", async (req,res)=>{
  try{
    await syncStocks();
    res.json({ ok:true });
  }catch(err){
    logger.error("Stock sync error", err);
    res.status(500).json({ ok:false, error: err.message });
  }
});

const port = process.env.PORT || 5050;
app.listen(port, ()=>{
  logger.info(`Sync engine running on port ${port}`);
});