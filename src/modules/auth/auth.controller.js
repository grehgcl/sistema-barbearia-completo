const db = require('../../database/db');
const jwt = require('jsonwebtoken');

exports.login = (req, res) => {
    const { email, senha } = req.body;

    // Busca em usuarios primeiro
    let usuario = db.usuarios.find(u => u.email === email);
    let role = 'admin';

    // Se não achou, busca em barbeiros ativos
    if (!usuario) {
        usuario = db.barbeiros.find(b => b.email === email && b.ativo !== false);
        role = 'barbeiro';
    }

    if (!usuario) {
        return res.status(401).json({ message: 'Email ou senha inválidos' });
    }

    // Compara senha direto, sem hash
    if (usuario.senha !== senha) {
        return res.status(401).json({ message: 'Email ou senha inválidos' });
    }

    const token = jwt.sign(
        { id: usuario.id, role, nome: usuario.nome },
        process.env.JWT_SECRET || 'secret',
        { expiresIn: '8h' }
    );

    res.json({
        token,
        usuario: {
            id: usuario.id,
            nome: usuario.nome,
            email: usuario.email,
            role,
            comissao: usuario.comissao || null
        }
    });
};