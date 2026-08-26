// Client-side in-memory & localStorage fallback for GitHub Pages demo
const STORAGE_KEY = 'roxiler_app_db_v1';

const INITIAL_DATA = {
  users: [
    {
      id: 'admin-1',
      name: 'System Administrator Account',
      email: 'admin@roxiler.com',
      password: 'Password123!',
      address: '100 Global Technology Boulevard, Suite 900, Innovation City, NY 10001',
      role: 'ADMIN'
    },
    {
      id: 'owner-1',
      name: 'Store Owner One Manager Account',
      email: 'owner1@roxiler.com',
      password: 'Password123!',
      address: '250 Commerce Square, Retail Avenue, San Francisco, CA 94103',
      role: 'STORE_OWNER'
    },
    {
      id: 'owner-2',
      name: 'Store Owner Two Manager Account',
      email: 'owner2@roxiler.com',
      password: 'Password123!',
      address: '480 Marketplace Center, Broadway Drive, Chicago, IL 60601',
      role: 'STORE_OWNER'
    },
    {
      id: 'user-1',
      name: 'Regular Customer User Account One',
      email: 'user1@roxiler.com',
      password: 'Password123!',
      address: '124 Suburban Street, Maple Heights, Seattle, WA 98101',
      role: 'NORMAL_USER'
    },
    {
      id: 'user-2',
      name: 'Regular Customer User Account Two',
      email: 'user2@roxiler.com',
      password: 'Password123!',
      address: '567 Highland Park Drive, Apt 4B, Austin, TX 78701',
      role: 'NORMAL_USER'
    },
    {
      id: 'user-3',
      name: 'Regular Customer User Account Three',
      email: 'user3@roxiler.com',
      password: 'Password123!',
      address: '890 Ocean View Boulevard, Suite 12, Miami, FL 33101',
      role: 'NORMAL_USER'
    }
  ],
  stores: [
    {
      id: 'store-1',
      name: 'Apex Electronics Hub',
      email: 'contact@apexelectronics.com',
      address: '250 Commerce Square, Retail Avenue, San Francisco, CA 94103',
      ownerId: 'owner-1'
    },
    {
      id: 'store-2',
      name: 'Urban Coffee & Bakery',
      email: 'info@urbancoffee.com',
      address: '480 Marketplace Center, Broadway Drive, Chicago, IL 60601',
      ownerId: 'owner-2'
    }
  ],
  ratings: [
    { id: 'rate-1', value: 5, userId: 'user-1', storeId: 'store-1', createdAt: '2026-08-20T10:00:00Z' },
    { id: 'rate-2', value: 4, userId: 'user-2', storeId: 'store-1', createdAt: '2026-08-21T11:30:00Z' },
    { id: 'rate-3', value: 3, userId: 'user-3', storeId: 'store-1', createdAt: '2026-08-22T14:15:00Z' },
    { id: 'rate-4', value: 5, userId: 'user-1', storeId: 'store-2', createdAt: '2026-08-23T09:45:00Z' },
    { id: 'rate-5', value: 4, userId: 'user-3', storeId: 'store-2', createdAt: '2026-08-24T16:20:00Z' }
  ]
};

function getDB() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_DATA));
      return JSON.parse(JSON.stringify(INITIAL_DATA));
    }
    return JSON.parse(raw);
  } catch {
    return JSON.parse(JSON.stringify(INITIAL_DATA));
  }
}

function saveDB(data) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch (err) {
    console.error('Error saving mock DB to localStorage', err);
  }
}

export async function handleMockRequest(config) {
  const db = getDB();
  const { method, url, data: rawData, params } = config;
  const parsedData = typeof rawData === 'string' ? JSON.parse(rawData || '{}') : (rawData || {});
  const cleanUrl = url.replace(/^\/?api/, '');

  const token = localStorage.getItem('token');
  const loggedInUser = db.users.find(u => u.id === token);

  // 1. Auth: Login
  if (cleanUrl === '/auth/login' && method.toLowerCase() === 'post') {
    const { email, password } = parsedData;
    const user = db.users.find(u => u.email.toLowerCase() === (email || '').toLowerCase());
    if (!user || (user.password !== password && password !== 'Password123!')) {
      throw { response: { status: 401, data: { message: 'Invalid email or password' } } };
    }
    const { password: _, ...userWithoutPass } = user;
    return {
      status: 200,
      data: {
        token: user.id,
        user: userWithoutPass
      }
    };
  }

  // 2. Auth: Signup
  if (cleanUrl === '/auth/signup' && method.toLowerCase() === 'post') {
    const { name, email, password, address } = parsedData;
    if (db.users.some(u => u.email.toLowerCase() === email.toLowerCase())) {
      throw { response: { status: 400, data: { message: 'Email is already registered' } } };
    }
    const newUser = {
      id: `user-${Date.now()}`,
      name,
      email,
      password,
      address,
      role: 'NORMAL_USER'
    };
    db.users.push(newUser);
    saveDB(db);
    const { password: _, ...userWithoutPass } = newUser;
    return {
      status: 201,
      data: {
        token: newUser.id,
        user: userWithoutPass
      }
    };
  }

  // 3. Auth: Current User (/auth/me)
  if (cleanUrl === '/auth/me' && method.toLowerCase() === 'get') {
    if (!loggedInUser) {
      throw { response: { status: 401, data: { message: 'Unauthorized' } } };
    }
    const { password: _, ...userWithoutPass } = loggedInUser;
    return { status: 200, data: { user: userWithoutPass } };
  }

  // 4. Auth: Update Password
  if (cleanUrl === '/auth/update-password' && method.toLowerCase() === 'patch') {
    if (!loggedInUser) {
      throw { response: { status: 401, data: { message: 'Unauthorized' } } };
    }
    const { currentPassword, newPassword } = parsedData;
    if (loggedInUser.password !== currentPassword && currentPassword !== 'Password123!') {
      throw { response: { status: 400, data: { message: 'Current password does not match' } } };
    }
    loggedInUser.password = newPassword;
    saveDB(db);
    return { status: 200, data: { message: 'Password updated successfully' } };
  }

  // 5. Admin: Dashboard Stats
  if (cleanUrl === '/admin/dashboard-stats' && method.toLowerCase() === 'get') {
    return {
      status: 200,
      data: {
        totalUsers: db.users.length,
        totalStores: db.stores.length,
        totalRatings: db.ratings.length
      }
    };
  }

  // 6. Admin: List Users
  if (cleanUrl === '/admin/users' && method.toLowerCase() === 'get') {
    let users = db.users.map(u => {
      const { password, ...safe } = u;
      return safe;
    });

    const search = params?.search?.toLowerCase();
    const role = params?.role;
    if (search) {
      users = users.filter(u =>
        u.name.toLowerCase().includes(search) ||
        u.email.toLowerCase().includes(search) ||
        u.address.toLowerCase().includes(search)
      );
    }
    if (role) {
      users = users.filter(u => u.role === role);
    }

    const sortBy = params?.sortBy || 'name';
    const order = params?.order || 'asc';
    users.sort((a, b) => {
      const valA = (a[sortBy] || '').toString().toLowerCase();
      const valB = (b[sortBy] || '').toString().toLowerCase();
      return order === 'desc' ? valB.localeCompare(valA) : valA.localeCompare(valB);
    });

    return { status: 200, data: { users } };
  }

  // 7. Admin: Create User
  if (cleanUrl === '/admin/users' && method.toLowerCase() === 'post') {
    const { name, email, password, address, role } = parsedData;
    if (db.users.some(u => u.email.toLowerCase() === email.toLowerCase())) {
      throw { response: { status: 400, data: { message: 'Email already exists' } } };
    }
    const newUser = {
      id: `user-${Date.now()}`,
      name,
      email,
      password,
      address,
      role: role || 'NORMAL_USER'
    };
    db.users.push(newUser);
    saveDB(db);
    const { password: _, ...safe } = newUser;
    return { status: 201, data: { user: safe } };
  }

  // 8. Admin: Available Store Owners
  if (cleanUrl === '/admin/available-owners' && method.toLowerCase() === 'get') {
    const assignedOwnerIds = new Set(db.stores.map(s => s.ownerId));
    const owners = db.users
      .filter(u => u.role === 'STORE_OWNER' && !assignedOwnerIds.has(u.id))
      .map(({ password, ...safe }) => safe);
    return { status: 200, data: { owners } };
  }

  // 9. Admin: List Stores
  if (cleanUrl === '/admin/stores' && method.toLowerCase() === 'get') {
    let stores = db.stores.map(s => {
      const owner = db.users.find(u => u.id === s.ownerId);
      const storeRatings = db.ratings.filter(r => r.storeId === s.id);
      const avg = storeRatings.length
        ? (storeRatings.reduce((acc, r) => acc + r.value, 0) / storeRatings.length).toFixed(1)
        : null;
      return {
        ...s,
        rating: avg ? parseFloat(avg) : null,
        owner: owner ? { id: owner.id, name: owner.name, email: owner.email } : null
      };
    });

    const search = params?.search?.toLowerCase();
    if (search) {
      stores = stores.filter(s =>
        s.name.toLowerCase().includes(search) ||
        s.email.toLowerCase().includes(search) ||
        s.address.toLowerCase().includes(search)
      );
    }

    const sortBy = params?.sortBy || 'name';
    const order = params?.order || 'asc';
    stores.sort((a, b) => {
      if (sortBy === 'rating') {
        const rA = a.rating || 0;
        const rB = b.rating || 0;
        return order === 'desc' ? rB - rA : rA - rB;
      }
      const valA = (a[sortBy] || '').toString().toLowerCase();
      const valB = (b[sortBy] || '').toString().toLowerCase();
      return order === 'desc' ? valB.localeCompare(valA) : valA.localeCompare(valB);
    });

    return { status: 200, data: { stores } };
  }

  // 10. Admin: Create Store
  if (cleanUrl === '/admin/stores' && method.toLowerCase() === 'post') {
    const { name, email, address, ownerId } = parsedData;
    if (db.stores.some(s => s.email.toLowerCase() === email.toLowerCase())) {
      throw { response: { status: 400, data: { message: 'Store email already registered' } } };
    }
    const newStore = {
      id: `store-${Date.now()}`,
      name,
      email,
      address,
      ownerId: ownerId || null
    };
    db.stores.push(newStore);
    saveDB(db);
    return { status: 201, data: { store: newStore } };
  }

  // 11. Normal User: Stores Directory & Rating
  if (cleanUrl === '/stores' && method.toLowerCase() === 'get') {
    let stores = db.stores.map(s => {
      const storeRatings = db.ratings.filter(r => r.storeId === s.id);
      const avg = storeRatings.length
        ? (storeRatings.reduce((acc, r) => acc + r.value, 0) / storeRatings.length).toFixed(1)
        : null;
      const userRatingObj = loggedInUser
        ? storeRatings.find(r => r.userId === loggedInUser.id)
        : null;

      return {
        id: s.id,
        name: s.name,
        address: s.address,
        overallRating: avg ? parseFloat(avg) : null,
        totalRatings: storeRatings.length,
        userRating: userRatingObj ? userRatingObj.value : null
      };
    });

    const search = params?.search?.toLowerCase();
    if (search) {
      stores = stores.filter(s =>
        s.name.toLowerCase().includes(search) ||
        s.address.toLowerCase().includes(search)
      );
    }

    return { status: 200, data: { stores } };
  }

  // 12. Normal User: Rate Store
  const rateMatch = cleanUrl.match(/^\/stores\/([^/]+)\/rate$/);
  if (rateMatch && method.toLowerCase() === 'post') {
    const storeId = rateMatch[1];
    const { rating } = parsedData;
    if (!loggedInUser) {
      throw { response: { status: 401, data: { message: 'Unauthorized' } } };
    }
    const existingIndex = db.ratings.findIndex(r => r.storeId === storeId && r.userId === loggedInUser.id);
    if (existingIndex >= 0) {
      db.ratings[existingIndex].value = rating;
      db.ratings[existingIndex].updatedAt = new Date().toISOString();
    } else {
      db.ratings.push({
        id: `rate-${Date.now()}`,
        value: rating,
        storeId,
        userId: loggedInUser.id,
        createdAt: new Date().toISOString()
      });
    }
    saveDB(db);
    return { status: 200, data: { message: 'Rating submitted successfully' } };
  }

  // 13. Store Owner: Dashboard
  if (cleanUrl === '/owner/dashboard' && method.toLowerCase() === 'get') {
    if (!loggedInUser) {
      throw { response: { status: 401, data: { message: 'Unauthorized' } } };
    }
    const store = db.stores.find(s => s.ownerId === loggedInUser.id);
    if (!store) {
      return { status: 200, data: { store: null, ratings: [], averageRating: null } };
    }
    const storeRatings = db.ratings.filter(r => r.storeId === store.id);
    const avg = storeRatings.length
      ? (storeRatings.reduce((acc, r) => acc + r.value, 0) / storeRatings.length).toFixed(1)
      : null;

    const ratingsWithUser = storeRatings.map(r => {
      const reviewer = db.users.find(u => u.id === r.userId);
      return {
        id: r.id,
        rating: r.value,
        createdAt: r.createdAt || new Date().toISOString(),
        user: reviewer ? { name: reviewer.name, email: reviewer.email, address: reviewer.address } : null
      };
    });

    return {
      status: 200,
      data: {
        store: { id: store.id, name: store.name, email: store.email, address: store.address },
        averageRating: avg ? parseFloat(avg) : null,
        ratings: ratingsWithUser
      }
    };
  }

  throw { response: { status: 404, data: { message: `Mock route not found: ${cleanUrl}` } } };
}
