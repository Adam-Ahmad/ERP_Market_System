/**
 * Role-Based Access Control middleware.
 * Usage: router.post('/', auth, rbac('manage'), validate, controller.create)
 * Super Admin bypasses all checks.
 */
const rbac = (requiredAction) => async (req, res, next) => {
  try {
    const user = req.user;
    if (!user || !user.role) {
      return res.status(403).json({ success: false, message: 'No role assigned to user' });
    }

    // Super Admin bypass
    if (user.role.name === 'Super Admin') {
      return next();
    }

    const permissions = await user.role.getPermissions();
    const hasPermission = permissions.some(
      (p) => p.action === requiredAction || p.name === requiredAction
    );

    if (!hasPermission) {
      return res.status(403).json({
        success: false,
        message: `Insufficient permissions: "${requiredAction}" required`,
      });
    }
    next();
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = rbac;
