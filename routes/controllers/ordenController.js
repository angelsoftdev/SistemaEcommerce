const db = require("../db");

exports.crearOrden = async (req, res) => {
  const { usuarioId, productos, idempotencyKey } = req.body;

  const conn = await db.getConnection();

  try {
    await conn.beginTransaction();

    // 🔥 Idempotencia
    const [existente] = await conn.query(
      "SELECT * FROM ordenes WHERE idempotency_key = ?",
      [idempotencyKey]
    );

    if (existente.length > 0) {
      await conn.rollback();
      return res.json(existente[0]);
    }

    let total = 0;

    // 🔥 Validar stock
    for (let item of productos) {
      const [prod] = await conn.query(
        "SELECT * FROM productos WHERE id = ?",
        [item.productoId]
      );

      if (!prod[0] || prod[0].stock < item.cantidad) {
        throw new Error("Stock insuficiente");
      }

      total += prod[0].precio * item.cantidad;
    }

    // 🔥 Crear orden
    const [orden] = await conn.query(
      "INSERT INTO ordenes (usuario_id, total, estado, idempotency_key) VALUES (?, ?, 'creada', ?)",
      [usuarioId, total, idempotencyKey]
    );

    const ordenId = orden.insertId;

    // 🔥 Procesar productos
    for (let item of productos) {

      await conn.query(
        "UPDATE productos SET stock = stock - ? WHERE id = ?",
        [item.cantidad, item.productoId]
      );

      await conn.query(
        "INSERT INTO orden_detalle (orden_id, producto_id, cantidad) VALUES (?, ?, ?)",
        [ordenId, item.productoId, item.cantidad]
      );
    }

    // 🔥 Auditoría
    await conn.query(
      "INSERT INTO auditoria (evento, descripcion) VALUES (?, ?)",
      ["ORDEN_CREADA", `Orden ${ordenId} creada`]
    );

    await conn.commit();

    res.json({ message: "Orden creada", ordenId });

  } catch (err) {
    await conn.rollback();
    res.status(400).json({ error: err.message });
  } finally {
    conn.release();
  }
};