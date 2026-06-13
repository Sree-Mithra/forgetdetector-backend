const jwt = require('jsonwebtoken');
const { SECRET } = require('./auth');

function protect(req, res, next) {
  // Get token from request header
  const token = req.headers['authorization'];

  if (!token) {
    return res.status(401).json({ error: 'No token — please login first' });
  }

  try {
    // Verify the token is real and not expired
    const decoded = jwt.verify(token, SECRET);
    req.userId = decoded.userId;
    next(); // token is valid — continue to the route
  } catch (err) {
    return res.status(401).json({ error: 'Invalid token — please login again' });
  }
}

module.exports = protect;