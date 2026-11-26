import { getDatabase } from './database';

function parseProduct(row) {
  if (!row) return null;
  let notificationIds = [];
  if (row.notification_ids) {
    try {
      notificationIds = JSON.parse(row.notification_ids);
    } catch {
      notificationIds = [];
    }
  }
  return { ...row, notification_ids: notificationIds };
}

export async function getAllProducts() {
  const db = await getDatabase();
  const rows = await db.getAllAsync('SELECT * FROM products ORDER BY created_at DESC');
  return rows.map(parseProduct);
}

export async function getProductById(id) {
  const db = await getDatabase();
  const row = await db.getFirstAsync('SELECT * FROM products WHERE id = ?', [id]);
  return parseProduct(row);
}

export async function createProduct(product) {
  const db = await getDatabase();
  const now = new Date().toISOString();
  const result = await db.runAsync(
    `INSERT INTO products (
      name, brand, category, model_number, purchase_date, purchase_price,
      warranty_months, warranty_expiry_date, notes, product_image_uri,
      invoice_uri, invoice_type, invoice_name,
      warranty_doc_uri, warranty_doc_type, warranty_doc_name, warranty_url,
      notification_ids, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      product.name,
      product.brand || '',
      product.category || 'Other',
      product.model_number || '',
      product.purchase_date || '',
      product.purchase_price ?? null,
      product.warranty_months ?? null,
      product.warranty_expiry_date || '',
      product.notes || '',
      product.product_image_uri || '',
      product.invoice_uri || '',
      product.invoice_type || '',
      product.invoice_name || '',
      product.warranty_doc_uri || '',
      product.warranty_doc_type || '',
      product.warranty_doc_name || '',
      product.warranty_url || '',
      JSON.stringify(product.notification_ids || []),
      now,
      now,
    ]
  );
  return result.lastInsertRowId;
}

export async function updateProduct(id, product) {
  const db = await getDatabase();
  const now = new Date().toISOString();
  await db.runAsync(
    `UPDATE products SET
      name = ?, brand = ?, category = ?, model_number = ?, purchase_date = ?,
      purchase_price = ?, warranty_months = ?, warranty_expiry_date = ?, notes = ?,
      product_image_uri = ?, invoice_uri = ?, invoice_type = ?, invoice_name = ?,
      warranty_doc_uri = ?, warranty_doc_type = ?, warranty_doc_name = ?,
      warranty_url = ?, notification_ids = ?, updated_at = ?
    WHERE id = ?`,
    [
      product.name,
      product.brand || '',
      product.category || 'Other',
      product.model_number || '',
      product.purchase_date || '',
      product.purchase_price ?? null,
      product.warranty_months ?? null,
      product.warranty_expiry_date || '',
      product.notes || '',
      product.product_image_uri || '',
      product.invoice_uri || '',
      product.invoice_type || '',
      product.invoice_name || '',
      product.warranty_doc_uri || '',
      product.warranty_doc_type || '',
      product.warranty_doc_name || '',
      product.warranty_url || '',
      JSON.stringify(product.notification_ids || []),
      now,
      id,
    ]
  );
}

export async function deleteProduct(id) {
  const db = await getDatabase();
  await db.runAsync('DELETE FROM products WHERE id = ?', [id]);
}
