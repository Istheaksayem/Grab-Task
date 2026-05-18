const { ObjectId } = require('mongodb');

module.exports = function(app, db) {
  
  // POST add product
  app.post('/api/admin/products', async (req, res) => {
    try {
      const { name, image, orderAmount, commission, vipTier } = req.body;
      
      if (!name || !vipTier) {
        return res.status(400).json({
          success: false,
          message: 'Name and VIP Tier are required'
        });
      }
      
      const newProduct = {
        name,
        image: image || '/placeholder-product.jpg',
        orderAmount: parseFloat(orderAmount) || 0,
        commission: parseFloat(commission) || 0,
        vipTier,
        createdAt: new Date(),
        updatedAt: new Date()
      };
      
      const result = await db.collection('products').insertOne(newProduct);
      
      res.status(201).json({
        success: true,
        message: 'Product added successfully',
        data: { ...newProduct, _id: result.insertedId }
      });
    } catch (error) {
      console.error('Add product error:', error);
      res.status(500).json({ 
        success: false,
        error: error.message 
      });
    }
  });

  // GET all products
  app.get('/api/admin/products', async (req, res) => {
    try {
      const products = await db.collection('products').find({}).sort({ createdAt: -1 }).toArray();
      res.json({
        success: true,
        count: products.length,
        data: products
      });
    } catch (error) {
      console.error('Get products error:', error);
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  });

  // PUT update product
  app.put('/api/admin/products/:id', async (req, res) => {
    try {
      const { id } = req.params;
      const { name, image, orderAmount, commission, vipTier } = req.body;
      
      const updateData = { updatedAt: new Date() };
      
      if (name !== undefined) updateData.name = name;
      if (image !== undefined) updateData.image = image;
      if (orderAmount !== undefined) updateData.orderAmount = parseFloat(orderAmount) || 0;
      if (commission !== undefined) updateData.commission = parseFloat(commission) || 0;
      if (vipTier !== undefined) updateData.vipTier = vipTier;
      
      const result = await db.collection('products').updateOne(
        { _id: new ObjectId(id) },
        { $set: updateData }
      );
      
      if (result.matchedCount === 0) {
        return res.status(404).json({
          success: false,
          message: 'Product not found'
        });
      }
      
      res.json({
        success: true,
        message: 'Product updated successfully'
      });
    } catch (error) {
      console.error('Update product error:', error);
      res.status(500).json({ 
        success: false,
        error: error.message 
      });
    }
  });

  // DELETE product
  app.delete('/api/admin/products/:id', async (req, res) => {
    try {
      const { id } = req.params;
      
      const result = await db.collection('products').deleteOne({ 
        _id: new ObjectId(id) 
      });
      
      if (result.deletedCount === 0) {
        return res.status(404).json({
          success: false,
          message: 'Product not found'
        });
      }
      
      res.json({
        success: true,
        message: 'Product deleted successfully'
      });
    } catch (error) {
      console.error('Delete product error:', error);
      res.status(500).json({ 
        success: false,
        error: error.message 
      });
    }
  });

};
