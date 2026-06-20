const express = require('express');
const mariadb = require('mariadb');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

const pool = mariadb.createPool({
    host: '10.184.0.2',
    user: 'user_2211523035',
    password: 'Rahasia2026!',
    database: 'db_2211523035',
    connectionLimit: 5
});

app.get('/health', async (req, res) => {
    try {
        const conn = await pool.getConnection();
        conn.release();
        res.json({ status: "success", message: "Backend is running", database: "connected", student: { name: "Darrel", nim: "2211523035" } });
    } catch (err) {
        res.status(500).json({ status: "error", message: "Backend running, db disconnected", database: "disconnected", student: { name: "Darrel", nim: "2211523035" } });
    }
});

app.get('/schema', (req, res) => {
    res.json({
        student: { name: "Darrel", nim: "2211523035" },
        resource: { name: "warhammer_factions", label: "Data Faksi Warhammer 40k", description: "Arsip faksi Warhammer 40k" },
        fields: [
            { name: "name", label: "Nama Faksi", type: "text", required: true, showInTable: true },
            { name: "primarch_or_leader", label: "Primarch/Pemimpin", type: "text", required: true, showInTable: true },
            { name: "threat_level", label: "Tingkat Ancaman", type: "text", required: true, showInTable: true },
            { name: "allegiance", label: "Aliansi", type: "text", required: true, showInTable: true }
        ],
        endpoints: { list: "/warhammer_factions", detail: "/warhammer_factions/{id}", create: "/warhammer_factions", update: "/warhammer_factions/{id}", delete: "/warhammer_factions/{id}" }
    });
});

app.get('/warhammer_factions', async (req, res) => { let conn; try { conn = await pool.getConnection(); const rows = await conn.query("SELECT * FROM warhammer_factions"); res.json({ status: "success", data: rows }); } catch (err) { res.status(500).json({ error: err.message }); } finally { if (conn) conn.release(); } });
app.get('/warhammer_factions/:id', async (req, res) => { let conn; try { conn = await pool.getConnection(); const rows = await conn.query("SELECT * FROM warhammer_factions WHERE id = ?", [req.params.id]); if(rows.length > 0) res.json({ status: "success", data: rows[0] }); else res.status(404).json({ error: "Not found" }); } catch (err) { res.status(500).json({ error: err.message }); } finally { if (conn) conn.release(); } });
app.post('/warhammer_factions', async (req, res) => { let conn; try { const { name, primarch_or_leader, threat_level, allegiance } = req.body; conn = await pool.getConnection(); const result = await conn.query("INSERT INTO warhammer_factions (name, primarch_or_leader, threat_level, allegiance) VALUES (?, ?, ?, ?)", [name, primarch_or_leader, threat_level, allegiance]); res.json({ status: "success", data: { id: Number(result.insertId), name, primarch_or_leader, threat_level, allegiance } }); } catch (err) { res.status(500).json({ error: err.message }); } finally { if (conn) conn.release(); } });
app.put('/warhammer_factions/:id', async (req, res) => { let conn; try { const { name, primarch_or_leader, threat_level, allegiance } = req.body; conn = await pool.getConnection(); await conn.query("UPDATE warhammer_factions SET name=?, primarch_or_leader=?, threat_level=?, allegiance=? WHERE id=?", [name, primarch_or_leader, threat_level, allegiance, req.params.id]); res.json({ status: "success", data: { id: Number(req.params.id), name, primarch_or_leader, threat_level, allegiance } }); } catch (err) { res.status(500).json({ error: err.message }); } finally { if (conn) conn.release(); } });
app.delete('/warhammer_factions/:id', async (req, res) => { let conn; try { conn = await pool.getConnection(); await conn.query("DELETE FROM warhammer_factions WHERE id = ?", [req.params.id]); res.json({ status: "success", message: "Deleted" }); } catch (err) { res.status(500).json({ error: err.message }); } finally { if (conn) conn.release(); } });

app.listen(80, () => { console.log(`Backend Server Warhammer 40k menyala!`); });
