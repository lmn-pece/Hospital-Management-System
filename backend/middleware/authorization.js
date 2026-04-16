const requireAdmin = (req, res, next) => {
  if (req.user?.role !== 'admin') {
    return res.status(403).json({ error: '无权限' });
  }

  next();
};

const getScopedCustomerId = (req, requestedCustomerId) => {
  if (req.user?.role === 'admin') {
    return requestedCustomerId;
  }

  if (req.user?.role === 'customer') {
    if (requestedCustomerId && requestedCustomerId !== req.user.id) {
      return null;
    }

    return req.user.id;
  }

  return null;
};

const canAccessCustomer = (req, customerId) => {
  if (req.user?.role === 'admin') {
    return true;
  }

  return req.user?.role === 'customer' && req.user.id === customerId;
};

module.exports = {
  requireAdmin,
  getScopedCustomerId,
  canAccessCustomer
};
