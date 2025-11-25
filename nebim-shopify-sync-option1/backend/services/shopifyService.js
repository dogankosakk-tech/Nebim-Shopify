const Shopify = require("shopify-api-node");
const path = require("path");
const fs = require("fs");
const logger = require("./logger");

if (!process.env.SHOPIFY_SHOP || !process.env.SHOPIFY_TOKEN || !process.env.SHOPIFY_API_VERSION) {
  logger.warn("Shopify env vars missing; Shopify integration may not work.");
}

const shopify = new Shopify({
  shopName: (process.env.SHOPIFY_SHOP || "").replace(".myshopify.com",""),
  accessToken: process.env.SHOPIFY_TOKEN || "",
  apiVersion: process.env.SHOPIFY_API_VERSION || "2024-10"
});

// simple 1 Nebim row -> 1 Shopify product (single variant)
async function upsertProductFromNebim(row){
  const sku = row.URUN_KODU;
  const title = `${row.TUR || ""} ${row.URUN_KODU}`.trim();
  const bodyHtml = row.DETAY || "";
  const vendor = row.MARKA || "";
  const barcode = String(row.BARKOD);
  const price = row.FIYAT || 0;

  // try to find existing product by SKU via search
  const existing = await shopify.product.list({ limit: 1, sku });
  let product;

  // images from filesystem
  const images = await collectImagesForBarcode(barcode);

  if (existing && existing.length){
    const p = existing[0];
    product = await shopify.product.update(p.id, {
      title,
      body_html: bodyHtml,
      vendor,
      variants: [{
        id: p.variants[0].id,
        price: price,
        sku,
        barcode,
        inventory_management: "SHOPIFY"
      }]
    });
  } else {
    product = await shopify.product.create({
      title,
      body_html: bodyHtml,
      vendor,
      variants: [{
        price: price,
        sku,
        barcode,
        inventory_management: "SHOPIFY"
      }]
    });
  }

  // attach images if any
  if (images.length){
    for (const img of images){
      try{
        const data = fs.readFileSync(img);
        await shopify.productImage.create(product.id, {
          attachment: data.toString("base64"),
          filename: path.basename(img)
        });
      }catch(e){
        logger.error("Image upload failed: " + e.message);
      }
    }
  }

  return product;
}

async function updateVariantInventory(productId, variantId, qty){
  try{
    await shopify.inventoryLevel.set({
      inventory_item_id: variantId,
      available: qty
    });
  }catch(e){
    logger.error("Failed to update inventory: " + e.message);
  }
}

async function collectImagesForBarcode(barcode){
  const root = process.env.IMAGE_ROOT;
  if (!root) return [];
  let files;
  try{
    files = fs.readdirSync(root);
  }catch(e){
    logger.error("IMAGE_ROOT read error: " + e.message);
    return [];
  }

  const prefix = String(barcode) + "_(";
  return files
    .filter(f => f.startsWith(prefix) && f.toLowerCase().endsWith(".jpg"))
    .map(f => path.join(root, f));
}

module.exports = { upsertProductFromNebim, updateVariantInventory };