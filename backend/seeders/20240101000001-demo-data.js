'use strict';

const bcrypt = require('bcryptjs');

module.exports = {
  async up(queryInterface, Sequelize) {
    const now = new Date();

    // 1. Branches
    await queryInterface.bulkInsert('Branches', [
      {
        name: 'Headquarters',
        code: 'HQ',
        city: 'Riyadh',
        country: 'Saudi Arabia',
        email: 'hq@erp.com',
        is_active: true,
        created_at: now,
        updated_at: now,
      },
      {
        name: 'North Branch',
        code: 'NB',
        city: 'Jeddah',
        country: 'Saudi Arabia',
        email: 'north@erp.com',
        is_active: true,
        created_at: now,
        updated_at: now,
      },
    ]);

    // 2. Roles
    await queryInterface.bulkInsert('Roles', [
      { name: 'Super Admin', description: 'Full system access', branch_id: null, is_system: true, is_active: true, created_at: now, updated_at: now },
      { name: 'Branch Manager', description: 'Manages one branch', branch_id: null, is_system: true, is_active: true, created_at: now, updated_at: now },
      { name: 'Sales Clerk', description: 'Sales and POS operations', branch_id: null, is_system: true, is_active: true, created_at: now, updated_at: now },
      { name: 'Accountant', description: 'Finance and accounting', branch_id: null, is_system: true, is_active: true, created_at: now, updated_at: now },
      { name: 'Inventory Manager', description: 'Stock and product management', branch_id: null, is_system: true, is_active: true, created_at: now, updated_at: now },
    ]);

    // 3. Permissions
    const permissions = [
      // Users & Roles
      { name: 'manage_users', resource: 'users', action: 'manage', description: 'Create, edit, deactivate users' },
      { name: 'view_users', resource: 'users', action: 'view', description: 'View users list' },
      { name: 'manage_roles', resource: 'roles', action: 'manage', description: 'Create and manage roles' },
      { name: 'view_roles', resource: 'roles', action: 'view', description: 'View roles list' },
      // Branches
      { name: 'manage_branches', resource: 'branches', action: 'manage', description: 'Manage branches' },
      { name: 'view_branches', resource: 'branches', action: 'view', description: 'View branches' },
      // Products / Inventory
      { name: 'manage_products', resource: 'products', action: 'manage', description: 'Create, edit products' },
      { name: 'view_products', resource: 'products', action: 'view', description: 'View products' },
      { name: 'manage_inventory', resource: 'inventory', action: 'manage', description: 'Adjust stock levels' },
      { name: 'view_inventory', resource: 'inventory', action: 'view', description: 'View stock levels' },
      // Sales
      { name: 'manage_sales', resource: 'sales', action: 'manage', description: 'Create and process sales' },
      { name: 'view_sales', resource: 'sales', action: 'view', description: 'View sales and reports' },
      // Customers
      { name: 'manage_customers', resource: 'customers', action: 'manage', description: 'Manage customers' },
      { name: 'view_customers', resource: 'customers', action: 'view', description: 'View customers' },
      // Finance
      { name: 'manage_finance', resource: 'finance', action: 'manage', description: 'Journal entries and chart of accounts' },
      { name: 'view_finance', resource: 'finance', action: 'view', description: 'View finance reports' },
      { name: 'manage_invoices', resource: 'invoices', action: 'manage', description: 'Create and manage invoices' },
      { name: 'view_invoices', resource: 'invoices', action: 'view', description: 'View invoices' },
      // Reports
      { name: 'view_reports', resource: 'reports', action: 'view', description: 'View dashboard and analytics' },
      // Settings
      { name: 'manage_settings', resource: 'settings', action: 'manage', description: 'System settings' },
      { name: 'view_settings', resource: 'settings', action: 'view', description: 'View settings' },
    ];
    await queryInterface.bulkInsert('Permissions', permissions.map((p) => ({ ...p, created_at: now, updated_at: now })));

    // Map permission name -> id for linking. bulkInsert returns ids only with options; instead fetch them.
    const insertedPermissions = await queryInterface.sequelize.query(
      `SELECT id, name FROM "Permissions"`,
      { type: queryInterface.sequelize.QueryTypes.SELECT }
    );
    const permMap = {};
    insertedPermissions.forEach((p) => { permMap[p.name] = p.id; });

    // 4. RolePermissions: Super Admin gets all
    const superAdminRoleId = 1;
    const rolePerms = Object.values(permMap).map((pid) => ({
      role_id: superAdminRoleId,
      permission_id: pid,
      created_at: now,
      updated_at: now,
    }));
    await queryInterface.bulkInsert('RolePermissions', rolePerms);

    // Branch Manager gets key operational perms
    const branchManagerPerms = [
      'view_branches', 'manage_products', 'view_products', 'manage_inventory', 'view_inventory',
      'manage_sales', 'view_sales', 'manage_customers', 'view_customers',
      'manage_invoices', 'view_invoices', 'view_reports', 'view_settings',
    ].map((name) => ({ role_id: 2, permission_id: permMap[name], created_at: now, updated_at: now }));
    await queryInterface.bulkInsert('RolePermissions', branchManagerPerms);

    // Sales Clerk
    const salesClerkPerms = [
      'view_products', 'view_inventory', 'manage_sales', 'view_sales', 'manage_customers', 'view_customers',
    ].map((name) => ({ role_id: 3, permission_id: permMap[name], created_at: now, updated_at: now }));
    await queryInterface.bulkInsert('RolePermissions', salesClerkPerms);

    // Accountant
    const accountantPerms = [
      'view_products', 'view_sales', 'view_customers', 'manage_finance', 'view_finance',
      'manage_invoices', 'view_invoices', 'view_reports', 'view_settings',
    ].map((name) => ({ role_id: 4, permission_id: permMap[name], created_at: now, updated_at: now }));
    await queryInterface.bulkInsert('RolePermissions', accountantPerms);

    // Inventory Manager
    const inventoryPerms = [
      'manage_products', 'view_products', 'manage_inventory', 'view_inventory',
      'view_sales', 'view_reports', 'view_settings',
    ].map((name) => ({ role_id: 5, permission_id: permMap[name], created_at: now, updated_at: now }));
    await queryInterface.bulkInsert('RolePermissions', inventoryPerms);

    // 5. Users
    const adminPassword = await bcrypt.hash('admin123', 10);
    const managerPassword = await bcrypt.hash('manager123', 10);
    const clerkPassword = await bcrypt.hash('clerk123', 10);

    await queryInterface.bulkInsert('Users', [
      {
        email: 'admin@erp.com',
        password: adminPassword,
        first_name: 'System',
        last_name: 'Administrator',
        role_id: 1,
        branch_id: null,
        is_active: true,
        created_at: now,
        updated_at: now,
      },
      {
        email: 'manager@erp.com',
        password: managerPassword,
        first_name: 'Branch',
        last_name: 'Manager',
        role_id: 2,
        branch_id: 1,
        is_active: true,
        created_at: now,
        updated_at: now,
      },
      {
        email: 'clerk@erp.com',
        password: clerkPassword,
        first_name: 'Sales',
        last_name: 'Clerk',
        role_id: 3,
        branch_id: 1,
        is_active: true,
        created_at: now,
        updated_at: now,
      },
    ]);

    // 6. Categories
    await queryInterface.bulkInsert('Categories', [
      { name: 'Electronics', description: 'Electronic devices and accessories', branch_id: 1, created_at: now, updated_at: now },
      { name: 'Furniture', description: 'Office and home furniture', branch_id: 1, created_at: now, updated_at: now },
      { name: 'Groceries', description: 'Food and beverages', branch_id: 1, created_at: now, updated_at: now },
      { name: 'Clothing', description: 'Apparel and garments', branch_id: 1, created_at: now, updated_at: now },
    ]);

    // 7. Products
    await queryInterface.bulkInsert('Products', [
      { sku: 'EL-001', name: 'Laptop Pro 15"', description: '15-inch professional laptop', category_id: 1, branch_id: 1, purchase_price: 1200, sale_price: 1499, stock_quantity: 25, min_stock: 5, unit: 'pcs', is_active: true, created_at: now, updated_at: now },
      { sku: 'EL-002', name: 'Wireless Mouse', description: 'Ergonomic wireless mouse', category_id: 1, branch_id: 1, purchase_price: 15, sale_price: 29, stock_quantity: 120, min_stock: 20, unit: 'pcs', is_active: true, created_at: now, updated_at: now },
      { sku: 'EL-003', name: 'USB-C Hub', description: '7-port USB-C hub', category_id: 1, branch_id: 1, purchase_price: 35, sale_price: 59, stock_quantity: 60, min_stock: 10, unit: 'pcs', is_active: true, created_at: now, updated_at: now },
      { sku: 'FU-001', name: 'Office Chair', description: 'Ergonomic office chair', category_id: 2, branch_id: 1, purchase_price: 180, sale_price: 279, stock_quantity: 15, min_stock: 3, unit: 'pcs', is_active: true, created_at: now, updated_at: now },
      { sku: 'GR-001', name: 'Organic Honey', description: 'Pure organic honey 500g', category_id: 3, branch_id: 1, purchase_price: 8, sale_price: 15, stock_quantity: 200, min_stock: 30, unit: 'pcs', is_active: true, created_at: now, updated_at: now },
      { sku: 'CL-001', name: 'Cotton T-Shirt', description: '100% cotton t-shirt', category_id: 4, branch_id: 1, purchase_price: 10, sale_price: 22, stock_quantity: 100, min_stock: 25, unit: 'pcs', is_active: true, created_at: now, updated_at: now },
    ]);
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete('Users', null, {});
    await queryInterface.bulkDelete('RolePermissions', null, {});
    await queryInterface.bulkDelete('Permissions', null, {});
    await queryInterface.bulkDelete('Roles', null, {});
    await queryInterface.bulkDelete('Products', null, {});
    await queryInterface.bulkDelete('Categories', null, {});
    await queryInterface.bulkDelete('Branches', null, {});
  },
};
