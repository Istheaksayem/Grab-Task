const { ObjectId } = require('mongodb');

const PLACEHOLDER_IMAGE = '/placeholder-product.jpg';
const DEFAULT_LIMIT = 50;
const MAX_LIMIT = 100;

const listProjection = {
  name: 1,
  orderAmount: 1,
  commission: 1,
  vipTier: 1,
  status: 1,
  createdAt: 1,
  updatedAt: 1,
  hasImage: {
    $and: [
      { $ne: ['$image', null] },
      { $ne: ['$image', ''] },
      { $ne: ['$image', PLACEHOLDER_IMAGE] },
    ],
  },
  image: {
    $cond: {
      if: {
        $regexMatch: {
          input: { $ifNull: ['$image', ''] },
          regex: '^https?://',
        },
      },
      then: '$image',
      else: '$$REMOVE',
    },
  },
};

function parsePagination(query) {
  const page = Math.max(parseInt(query.page, 10) || 1, 1);
  const limit = Math.min(Math.max(parseInt(query.limit, 10) || DEFAULT_LIMIT, 1), MAX_LIMIT);
  return { page, limit, skip: (page - 1) * limit };
}

module.exports = function (app, db) {
  const products = db.collection('products');

  products.createIndex({ createdAt: -1 }).catch(() => {});
  products.createIndex({ vipTier: 1, createdAt: 1 }).catch(() => {});
  products.createIndex({ name: 1 }).catch(() => {});

  // POST add product
  app.post('/api/admin/products', async (req, res) => {
    try {
      const { name, image, orderAmount, commission, vipTier, status } = req.body;

      if (!name || !vipTier) {
        return res.status(400).json({
          success: false,
          message: 'Name and VIP Tier are required',
        });
      }

      const newProduct = {
        name,
        image: image || PLACEHOLDER_IMAGE,
        orderAmount: parseFloat(orderAmount) || 0,
        commission: parseFloat(commission) || 0,
        vipTier,
        status: status || 'incomplete',
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      const result = await products.insertOne(newProduct);

      res.status(201).json({
        success: true,
        message: 'Product added successfully',
        data: { ...newProduct, _id: result.insertedId },
      });
    } catch (error) {
      console.error('Add product error:', error);
      res.status(500).json({
        success: false,
        error: error.message,
      });
    }
  });

  // GET products (lean list — excludes base64 images)
  app.get('/api/admin/products', async (req, res) => {
    try {
      const { page, limit, skip } = parsePagination(req.query);
      const search = (req.query.search || '').trim();

      const filter = {};
      if (search) {
        filter.name = { $regex: search, $options: 'i' };
      }

      const pipeline = [
        { $match: filter },
        { $sort: { createdAt: -1 } },
        {
          $facet: {
            data: [{ $skip: skip }, { $limit: limit }, { $project: listProjection }],
            total: [{ $count: 'count' }],
          },
        },
      ];

      const [result] = await products.aggregate(pipeline).toArray();
      const data = result?.data || [];
      const total = result?.total[0]?.count || 0;

      res.json({
        success: true,
        count: data.length,
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit) || 1,
        data,
      });
    } catch (error) {
      console.error('Get products error:', error);
      res.status(500).json({
        success: false,
        error: error.message,
      });
    }
  });

  // GET single product (full document, for edit modal)
  app.get('/api/admin/products/:id', async (req, res) => {
    try {
      const { id } = req.params;

      if (!ObjectId.isValid(id)) {
        return res.status(400).json({ success: false, message: 'Invalid product ID' });
      }

      const product = await products.findOne({ _id: new ObjectId(id) });

      if (!product) {
        return res.status(404).json({ success: false, message: 'Product not found' });
      }

      res.json({ success: true, data: product });
    } catch (error) {
      console.error('Get product error:', error);
      res.status(500).json({
        success: false,
        error: error.message,
      });
    }
  });

  // GET product image only (lazy thumbnail load)
  app.get('/api/admin/products/:id/image', async (req, res) => {
    try {
      const { id } = req.params;

      if (!ObjectId.isValid(id)) {
        return res.status(400).json({ success: false, message: 'Invalid product ID' });
      }

      const product = await products.findOne(
        { _id: new ObjectId(id) },
        { projection: { image: 1 } }
      );

      if (!product) {
        return res.status(404).json({ success: false, message: 'Product not found' });
      }

      const image = product.image;
      const hasImage =
        image && image !== PLACEHOLDER_IMAGE;

      res.json({
        success: true,
        data: { image: hasImage ? image : null },
      });
    } catch (error) {
      console.error('Get product image error:', error);
      res.status(500).json({
        success: false,
        error: error.message,
      });
    }
  });

  // PUT update product
  app.put('/api/admin/products/:id', async (req, res) => {
    try {
      const { id } = req.params;
      const { name, image, orderAmount, commission, vipTier, status } = req.body;

      if (!ObjectId.isValid(id)) {
        return res.status(400).json({ success: false, message: 'Invalid product ID' });
      }

      const updateData = { updatedAt: new Date() };

      if (name !== undefined) updateData.name = name;
      if (image !== undefined) updateData.image = image;
      if (orderAmount !== undefined) updateData.orderAmount = parseFloat(orderAmount) || 0;
      if (commission !== undefined) updateData.commission = parseFloat(commission) || 0;
      if (vipTier !== undefined) updateData.vipTier = vipTier;
      if (status !== undefined) updateData.status = status;

      const result = await products.updateOne(
        { _id: new ObjectId(id) },
        { $set: updateData }
      );

      if (result.matchedCount === 0) {
        return res.status(404).json({
          success: false,
          message: 'Product not found',
        });
      }

      res.json({
        success: true,
        message: 'Product updated successfully',
      });
    } catch (error) {
      console.error('Update product error:', error);
      res.status(500).json({
        success: false,
        error: error.message,
      });
    }
  });

  // DELETE product
  app.delete('/api/admin/products/:id', async (req, res) => {
    try {
      const { id } = req.params;

      if (!ObjectId.isValid(id)) {
        return res.status(400).json({ success: false, message: 'Invalid product ID' });
      }

      const result = await products.deleteOne({
        _id: new ObjectId(id),
      });

      if (result.deletedCount === 0) {
        return res.status(404).json({
          success: false,
          message: 'Product not found',
        });
      }

      res.json({
        success: true,
        message: 'Product deleted successfully',
      });
    } catch (error) {
      console.error('Delete product error:', error);
      res.status(500).json({
        success: false,
        error: error.message,
      });
    }
  });
};
