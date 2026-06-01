const jwt = require('jsonwebtoken');

const autenticar = (req, res, next) => {
    const authHeader = req.headers.authorization;

    if (!authHeader) {
        return res.status(401).json({ message: 'Token não fornecido' });
    }

    const [, token] = authHeader.split(' ');

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secret');
        req.usuario = decoded; // {id, role, nome}
        return next();
    } catch (err) {
        return res.status(401).json({ message: 'Token inválido' });
    }
};

// Middleware pra verificar role
const verificarRole = (...rolesPermitidas) => {
    return (req, res, next) => {
        if (!req.usuario || !rolesPermitidas.includes(req.usuario.role)) {
            return res.status(403).json({ message: 'Sem permissão' });
        }
        next();
    };
};

module.exports = autenticar;
module.exports.verificarRole = verificarRole;