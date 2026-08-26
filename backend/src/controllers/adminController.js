import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

export const getDashboardStats = async (req, res) => {
  try {
    const totalUsers = await prisma.user.count();
    const totalStores = await prisma.store.count();
    const totalRatings = await prisma.rating.count();

    res.json({
      totalUsers,
      totalStores,
      totalRatings
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch dashboard statistics.', error: error.message });
  }
};

export const addUser = async (req, res) => {
  const { name, email, password, address, role } = req.body;

  try {
    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) {
      return res.status(400).json({ message: 'User with this email already exists.' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = await prisma.user.create({
      data: {
        name,
        email,
        password: hashedPassword,
        address,
        role
      },
      select: {
        id: true,
        name: true,
        email: true,
        address: true,
        role: true,
        createdAt: true
      }
    });

    res.status(201).json({ message: 'User created successfully!', user: newUser });
  } catch (error) {
    res.status(500).json({ message: 'Failed to create user.', error: error.message });
  }
};

export const getUsers = async (req, res) => {
  const { search, role, sortBy = 'name', order = 'asc' } = req.query;

  try {
    const whereCondition = {};

    if (role) {
      whereCondition.role = role;
    }

    if (search) {
      whereCondition.OR = [
        { name: { contains: search } },
        { email: { contains: search } },
        { address: { contains: search } }
      ];
    }

    const validSortFields = ['name', 'email', 'address', 'role', 'createdAt'];
    const sortField = validSortFields.includes(sortBy) ? sortBy : 'name';
    const sortOrder = order === 'desc' ? 'desc' : 'asc';

    const users = await prisma.user.findMany({
      where: whereCondition,
      orderBy: { [sortField]: sortOrder },
      select: {
        id: true,
        name: true,
        email: true,
        address: true,
        role: true,
        createdAt: true,
        store: {
          select: {
            id: true,
            name: true,
            ratings: {
              select: { value: true }
            }
          }
        }
      }
    });

    const formattedUsers = users.map(user => {
      let storeRating = null;
      if (user.role === 'STORE_OWNER' && user.store) {
        const ratings = user.store.ratings;
        if (ratings.length > 0) {
          const sum = ratings.reduce((acc, curr) => acc + curr.value, 0);
          storeRating = (sum / ratings.length).toFixed(1);
        } else {
          storeRating = 'No ratings yet';
        }
      }

      return {
        id: user.id,
        name: user.name,
        email: user.email,
        address: user.address,
        role: user.role,
        createdAt: user.createdAt,
        storeName: user.store?.name || null,
        rating: storeRating
      };
    });

    res.json(formattedUsers);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch users list.', error: error.message });
  }
};

export const addStore = async (req, res) => {
  const { name, email, address, ownerId } = req.body;

  try {
    const existingStoreEmail = await prisma.store.findUnique({ where: { email } });
    if (existingStoreEmail) {
      return res.status(400).json({ message: 'Store with this email already exists.' });
    }

    const owner = await prisma.user.findUnique({
      where: { id: ownerId },
      include: { store: true }
    });

    if (!owner) {
      return res.status(404).json({ message: 'Selected store owner user not found.' });
    }

    if (owner.role !== 'STORE_OWNER') {
      return res.status(400).json({ message: 'Assigned user does not have STORE_OWNER role.' });
    }

    if (owner.store) {
      return res.status(400).json({ message: 'This store owner is already managing another store.' });
    }

    const newStore = await prisma.store.create({
      data: {
        name,
        email,
        address,
        ownerId
      },
      include: {
        owner: { select: { id: true, name: true, email: true } }
      }
    });

    res.status(201).json({ message: 'Store added successfully!', store: newStore });
  } catch (error) {
    res.status(500).json({ message: 'Failed to add store.', error: error.message });
  }
};

export const getStores = async (req, res) => {
  const { search, sortBy = 'name', order = 'asc' } = req.query;

  try {
    const whereCondition = {};
    if (search) {
      whereCondition.OR = [
        { name: { contains: search } },
        { email: { contains: search } },
        { address: { contains: search } }
      ];
    }

    const stores = await prisma.store.findMany({
      where: whereCondition,
      include: {
        owner: { select: { id: true, name: true, email: true } },
        ratings: { select: { value: true } }
      }
    });

    let formattedStores = stores.map(store => {
      const total = store.ratings.length;
      const avg = total > 0 ? (store.ratings.reduce((a, b) => a + b.value, 0) / total) : 0;

      return {
        id: store.id,
        name: store.name,
        email: store.email,
        address: store.address,
        owner: store.owner,
        totalRatings: total,
        overallRating: total > 0 ? avg.toFixed(1) : 'No ratings yet',
        numericRating: avg
      };
    });

    // Handle sorting
    const sortOrder = order === 'desc' ? -1 : 1;
    formattedStores.sort((a, b) => {
      if (sortBy === 'rating') {
        return (a.numericRating - b.numericRating) * sortOrder;
      }
      const valA = (a[sortBy] || '').toString().toLowerCase();
      const valB = (b[sortBy] || '').toString().toLowerCase();
      if (valA < valB) return -1 * sortOrder;
      if (valA > valB) return 1 * sortOrder;
      return 0;
    });

    res.json(formattedStores);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch stores list.', error: error.message });
  }
};

export const getAvailableOwners = async (req, res) => {
  try {
    const owners = await prisma.user.findMany({
      where: {
        role: 'STORE_OWNER',
        store: null
      },
      select: {
        id: true,
        name: true,
        email: true
      }
    });
    res.json(owners);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch available store owners.', error: error.message });
  }
};
