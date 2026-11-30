const express = require('express');
const cors = require('cors');
const mysql = require('mysql2/promise');

const app = express();
app.use(cors());
app.use(express.json());

const pool = process.env.MYSQL_URL
  ? mysql.createPool(process.env.MYSQL_URL)
  : mysql.createPool({
      host: process.env.MYSQLHOST || 'localhost',
      user: process.env.MYSQLUSER || 'root',
      password: process.env.MYSQLPASSWORD || '',
      database: process.env.MYSQLDATABASE || 'db_negro',
      port: process.env.MYSQLPORT || 3306
    });

const wrap = fn => async (req, res) => {
  try { await fn(req, res); }
  catch (e) { console.error(e); res.status(500).json({ error: 'Error de base de datos' }); }
};

const add = async (referencia, talla, n) => {
  const [r] = await pool.query('SELECT 1 FROM productos WHERE referencia=? AND talla=?', [referencia, talla]);
  if (r.length) await pool.query('UPDATE productos SET cantidad=cantidad+? WHERE referencia=? AND talla=?', [n, referencia, talla]);
  else await pool.query('INSERT INTO productos (referencia, talla, cantidad) VALUES (?,?,?)', [referencia, talla, n]);
};

app.get('/api/health', (_, res) => res.json({ ok: true }));

app.post('/api/scan', wrap(async (req, res) => {
  const { reference, size } = req.body;
  if (!reference || !size) return res.status(400).json({ error: 'Datos incompletos' });
  await add(reference, size, 1);
  res.json({ ok: true });
}));

app.post('/api/delete', wrap(async (req, res) => {
  const { reference, size } = req.body;
  const [r] = await pool.query('SELECT cantidad FROM productos WHERE referencia=? AND talla=?', [reference, size]);
  if (!r.length) return res.status(404).json({ error: 'El producto no existe' });
  if (r[0].cantidad > 1) await pool.query('UPDATE productos SET cantidad=cantidad-1 WHERE referencia=? AND talla=?', [reference, size]);
  else await pool.query('DELETE FROM productos WHERE referencia=? AND talla=?', [reference, size]);
  res.json({ ok: true });
}));

app.post('/api/registro', wrap(async (req, res) => {
  const { referencia, talla } = req.body;
  const cantidad = parseInt(req.body.cantidad);
  if (!referencia || !talla || !cantidad) return res.status(400).json({ error: 'Faltan datos en el objeto de registro' });
  await add(referencia, talla, cantidad);
  res.json({ ok: true });
}));

app.get('/api/inventario', wrap(async (_, res) => {
  const [rows] = await pool.query('SELECT * FROM inventario_total ORDER BY referencia');
  res.json(rows);
}));

app.listen(process.env.PORT || 3000, () => console.log('API lista'));
