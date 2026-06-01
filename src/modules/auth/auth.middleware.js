const auth = (req, res, next) => {
    const authHeader = req.headers.authorization;

    if (!authHeader) {
        return res.status(401).json({ error: 'Token não fornecido' });
    }

    // Formato: "Bearer token_admin_123"
    const token = authHeader.split(' ')[1];

    if (!token) {
        return res.status(401).json({ error: 'Token mal formatado' });
    }

    // Como você tá usando token fixo no login, valida assim:
    if (token === 'token_admin_123' || token === 'token_cliente_123') {
        req.usuario = {
            token: token,
            role: token === 'token_admin_123' ? 'admin' : 'cliente'
        };
        next();
    } else {
        return res.status(401).json({ error: 'Token inválido' });
    }
};

module.exports = auth;