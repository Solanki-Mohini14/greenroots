import { Router } from 'express';
import { db } from '../utils/dbRepository.js';
import { protect } from '../middleware/auth.js';

const router = Router();

async function hydrateCart(items) {
  const products = await db.listProducts();
  const mapped = items
    .map((item) => {
      const product = products.find((p) => String(p._id) === String(item.productId));
      if (!product) return null;
      return {
        productId: String(product._id),
        slug: product.slug,
        name: product.name,
        categoryName: product.categoryName,
        price: product.price,
        originalPrice: product.originalPrice,
        image: product.images?.[0] || '',
        stock: product.stock,
        quantity: Math.min(item.quantity, Math.max(1, product.stock)),
      };
    })
    .filter(Boolean);
  return mapped;
}

router.get('/', protect, async (req, res) => {
  try {
    const cart = await db.getCart(req.user._id);
    const items = await hydrateCart(cart?.items || []);
    res.json({ success: true, items });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.post('/', protect, async (req, res) => {
  try {
    const { productId, quantity = 1 } = req.body;
    if (!productId) return res.status(400).json({ success: false, message: 'Product ID required.' });
    const product = await db.findProductBySlugOrId(productId);
    if (!product) return res.status(404).json({ success: false, message: 'Product not found.' });

    const cart = await db.getCart(req.user._id);
    const current = [...(cart?.items || [])];
    const idx = current.findIndex((i) => String(i.productId) === String(product._id));
    if (idx === -1) {
      current.push({ productId: String(product._id), quantity: Math.max(1, Number(quantity)) });
    } else {
      current[idx].quantity = Math.min(product.stock || 99, current[idx].quantity + Number(quantity));
    }
    await db.saveCart(req.user._id, current);
    const items = await hydrateCart(current);
    res.json({ success: true, items });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.put('/sync', protect, async (req, res) => {
  try {
    const { items = [] } = req.body;
    const clean = Array.isArray(items)
      ? items
          .filter((i) => i.productId && Number(i.quantity) > 0)
          .map((i) => ({ productId: String(i.productId), quantity: Number(i.quantity) }))
      : [];
    await db.saveCart(req.user._id, clean);
    const hydrated = await hydrateCart(clean);
    res.json({ success: true, items: hydrated });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.put('/:productId', protect, async (req, res) => {
  try {
    const { quantity } = req.body;
    const cart = await db.getCart(req.user._id);
    let current = [...(cart?.items || [])];
    if (Number(quantity) <= 0) {
      current = current.filter((i) => String(i.productId) !== req.params.productId);
    } else {
      const idx = current.findIndex((i) => String(i.productId) === req.params.productId);
      if (idx !== -1) current[idx].quantity = Number(quantity);
    }
    await db.saveCart(req.user._id, current);
    const items = await hydrateCart(current);
    res.json({ success: true, items });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.delete('/:productId', protect, async (req, res) => {
  try {
    const cart = await db.getCart(req.user._id);
    const current = (cart?.items || []).filter((i) => String(i.productId) !== req.params.productId);
    await db.saveCart(req.user._id, current);
    const items = await hydrateCart(current);
    res.json({ success: true, items });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.delete('/', protect, async (req, res) => {
  try {
    await db.saveCart(req.user._id, []);
    res.json({ success: true, items: [] });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

export default router;
