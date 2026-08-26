import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export const getOwnerDashboard = async (req, res) => {
  const userId = req.user.userId;

  try {
    const store = await prisma.store.findUnique({
      where: { ownerId: userId },
      include: {
        ratings: {
          include: {
            user: {
              select: {
                id: true,
                name: true,
                email: true,
                address: true
              }
            }
          },
          orderBy: { updatedAt: 'desc' }
        }
      }
    });

    if (!store) {
      return res.status(404).json({
        message: 'No store is currently assigned to your account. Please contact an administrator.'
      });
    }

    const totalRatings = store.ratings.length;
    const avgRating = totalRatings > 0
      ? (store.ratings.reduce((acc, curr) => acc + curr.value, 0) / totalRatings).toFixed(1)
      : 'No ratings yet';

    const ratingDetails = store.ratings.map(r => ({
      ratingId: r.id,
      rating: r.value,
      updatedAt: r.updatedAt,
      user: r.user
    }));

    res.json({
      store: {
        id: store.id,
        name: store.name,
        email: store.email,
        address: store.address,
        averageRating: avgRating,
        totalRatings
      },
      ratings: ratingDetails
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch owner dashboard data.', error: error.message });
  }
};
