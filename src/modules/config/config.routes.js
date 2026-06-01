const router = require('express').Router();
const autenticar = require('../../middlewares/auth');
const db = require('../../database/db');

router.use(autenticar);

// Lista bloqueios
router.get('/bloqueios', (req, res) => {
    res.json(db.bloqueios || []);
});

// Cria bloqueio
router.post('/bloqueios', (req, res) => {
    const novo = {
        id: (db.bloqueios?.length || 0) + 1,
        ...req.body
    };
    if (!db.bloqueios) db.bloqueios = [];
    db.bloqueios.push(novo);
    res.status(201).json(novo);
});

// Remove bloqueio
router.delete('/bloqueios/:id', (req, res) => {
    const id = parseInt(req.params.id);
    db.bloqueios = db.bloqueios.filter(b => b.id !== id);
    res.status(204).send();
});

module.exports = router;