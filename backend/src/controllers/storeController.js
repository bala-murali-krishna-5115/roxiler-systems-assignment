import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export const getStoresForUser = async (req, res) => {
  const { search, sortBy = 'name', order = 'asc' } = req.query;
  const userId = req.user.userId;

  try {
    const whereCondition = {};
    if (search) {
      whereCondition.OR = [
        { name: { contains: search } },
        { address: { contains: search } }
      ];
    }

    const stores = await prisma.store.findMany({
      where: whereCondition,
      include: {
        ratings: true
      }
    });

    let formattedStores = stores.map(store => {
      const totalRatings = store.ratings.length;
      const avgRating = totalRatings > 0
        ? (store.ratings.reduce((acc, curr) => acc + curr.value, 0) / totalRatings)
        : 0;

      const userRatingEntry = store.ratings.find(r => r.userId === userId);

      return {
        id: store.id,
        name: store.name,
        email: store.email,
        address: store.address,
        totalRatings,
        overallRating: totalRatings > 0 ? avgRating.toFixed(1) : 'No ratings yet',
        numericRating: avgRating,
        userSubmittedRating: userRatingEntry ? userRatingEntry.value : null
      };
    });

    // Handle sorting
    const sortOrder = order === 'desc' ? -1 : 1;
    formattedStores.sort((a, b) => {
      if (sortBy === 'rating') {
        return (a.numericRating - b.numericRating) * sortOrder;
      }
      if (sortBy === 'userRating') {
        const valA = a.userSubmittedRating || 0;
        const valB = b.userSubmittedRating || 0;
        return (valA - valB) * sortOrder;
      }
      const valA = (a[sortBy] || '').toString().toLowerCase();
      const valB = (b[sortBy] || '').toString().toLowerCase();
      if (valA < valB) return -1 * sortOrder;
      if (valA > valB) return 1 * sortOrder;
      return 0;
    });

    res.json(formattedStores);
  } catch (error) {
    res.status(500).json({ message: 'Failed to retrieve store listings.', error: error.message });
  }
};

export const submitRating = async (req, res) => {
  const { storeId } = req.params;
  const { rating } = req.body;
  const userId = req.user.userId;

  try {
    const store = await prisma.store.findUnique({ where: { id: storeId } });
    if (!store) {
      return res.status(404).json({ message: 'Store not found.' });
    }

    const ratingValue = parseInt(rating, 10);
    if (isNaN(ratingValue) || ratingValue < 1 || ratingValue > 5) {
      return res.status(400).json({ message: 'Rating must be an integer between 1 and 5.' });
    }

    // Upsert rating (create if new rating, update if user already rated)
    const updatedRating = await prisma.rating.upsert({
      where: {
        userId_storeId: {
          userId,
          storeId
        }
      },
      update: {
        value: ratingValue
      },
      create: {
        userId,
        storeId,
        value: ratingValue
      }
    });

    // Calculate new overall rating
    const allRatings = await prisma.rating.findMany({ where: { storeId } });
    const avg = (allRatings.reduce((a, b) => a + b.value, 0) / allRatings.length).toFixed(1);

    res.json({
      message: 'Rating submitted successfully!',
      rating: updatedRating.value,
      overallRating: avg,
      totalRatings: allRatings.length
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to submit rating.', error: error.message });
  }
};
