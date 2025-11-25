"use client";

import { useEffect, useState } from "react";
import { api } from "../services/api";

export default function Dashboard(){
  const [loading, setLoading] = useState(true);
  const [sys, setSys] = useState(null);
  const [products, setProducts] = useState([]);
  const [err, setErr] = useState("");

  const load = async()=>{
    setErr("");
    try{
      const [s, p] = await Promise.all([
        api.system().catch(()=>null),
        api.productsReport().catch(()=>[])
      ]);
      setSys(s);
      setProducts(p);
    }catch(e){
      setErr(e.message || "Load error");
    }finally{
      setLoading(false);
    }
  };

  useEffect(()=>{ load(); },[]);

  const runSyncProducts = async()=>{
    setErr("");
    setLoading(true);
    try{
      await api.syncProducts();
      await load();
    }catch(e){
      setErr(e.message || "Sync error");
      setLoading(false);
    }
  };

  const runSyncStocks = async()=>{
    setErr("");
    setLoading(true);
    try{
      await api.syncStocks();
      await load();
    }catch(e){
      setErr(e.message || "Sync error");
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight:"100vh", padding:"24px", background:"#f3f4f6" }}>
      <div style={{
        maxWidth:"1120px",
        margin:"0 auto",
        display:"grid",
        gap:"16px"
      }}>
        <header style={{ display:"flex", justifyContent:"space-between", alignItems:"center" }}>
          <div>
            <h1 style={{ fontSize:"24px", margin:0 }}>Delfiee Wholesale Sync Panel</h1>
            <p style={{ margin:0, color:"#6b7280", fontSize:"14px" }}>
              Nebim V3 ↔ Shopify product, stock and description sync
            </p>
          </div>
          <div style={{ display:"flex", gap:"8px" }}>
            <button onClick={runSyncProducts}
              style={{ padding:"8px 14px", borderRadius:"999px", border:"none", background:"#111827", color:"white", fontSize:"14px", cursor:"pointer" }}>
              Sync Products
            </button>
            <button onClick={runSyncStocks}
              style={{ padding:"8px 14px", borderRadius:"999px", border:"1px solid #d1d5db", background:"white", color:"#111827", fontSize:"14px", cursor:"pointer" }}>
              Sync Stocks
            </button>
          </div>
        </header>

        {err && (
          <div style={{ padding:"10px 12px", borderRadius:"8px", background:"#fee2e2", color:"#b91c1c", fontSize:"14px" }}>
            {err}
          </div>
        )}

        <section style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit,minmax(220px,1fr))", gap:"12px" }}>
          <div style={{ padding:"12px 14px", borderRadius:"12px", background:"white", border:"1px solid #e5e7eb" }}>
            <div style={{ fontSize:"12px", color:"#6b7280" }}>Last product sync</div>
            <div style={{ fontSize:"16px", fontWeight:600 }}>
              {sys?.state?.find?.(s=>s.key_name==="products")?.last_sync || "-"}
            </div>
          </div>
          <div style={{ padding:"12px 14px", borderRadius:"12px", background:"white", border:"1px solid #e5e7eb" }}>
            <div style={{ fontSize:"12px", color:"#6b7280" }}>Last stock sync</div>
            <div style={{ fontSize:"16px", fontWeight:600 }}>
              {sys?.state?.find?.(s=>s.key_name==="stocks")?.last_sync || "-"}
            </div>
          </div>
          <div style={{ padding:"12px 14px", borderRadius:"12px", background:"white", border:"1px solid #e5e7eb" }}>
            <div style={{ fontSize:"12px", color:"#6b7280" }}>Error count</div>
            <div style={{ fontSize:"16px", fontWeight:600 }}>
              {sys?.errors?.length ?? 0}
            </div>
          </div>
        </section>

        <section style={{ marginTop:"8px" }}>
          <h2 style={{ fontSize:"16px", marginBottom:"8px" }}>Recent mapped products</h2>
          <div style={{
            borderRadius:"12px",
            border:"1px solid #e5e7eb",
            background:"white",
            overflow:"hidden"
          }}>
            <table style={{ width:"100%", borderCollapse:"collapse", fontSize:"13px" }}>
              <thead style={{ background:"#f9fafb" }}>
                <tr>
                  <th style={th}>Barcode</th>
                  <th style={th}>Code</th>
                  <th style={th}>Shopify ID</th>
                  <th style={th}>Last sync</th>
                </tr>
              </thead>
              <tbody>
                {products && products.length ? products.map(p=>(
                  <tr key={p.id}>
                    <td style={td}>{p.nebim_barcode}</td>
                    <td style={td}>{p.nebim_code}</td>
                    <td style={td}>{p.shopify_product_id}</td>
                    <td style={td}>{p.last_sync}</td>
                  </tr>
                )):(
                  <tr>
                    <td style={td} colSpan={4}>
                      {loading ? "Loading..." : "No products synced yet."}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
}

const th = {
  textAlign:"left",
  padding:"8px 10px",
  borderBottom:"1px solid #e5e7eb",
  fontWeight:500,
  color:"#4b5563"
};

const td = {
  padding:"8px 10px",
  borderBottom:"1px solid #f3f4f6",
  color:"#111827"
};