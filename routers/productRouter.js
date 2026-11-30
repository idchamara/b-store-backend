import express from 'express';
import { addProduct, deleteProduct, getProduct, getProductById, searchProduct, updateProduct } from '../controllers/productController.js';

const productRouter = express.Router();

productRouter.post("/", addProduct);
productRouter.get("/", getProduct);
productRouter.get("/search/:id", searchProduct);
productRouter.get("/:id", getProductById)
productRouter.delete("/:productId", deleteProduct);
productRouter.put("/:productId", updateProduct);



export default productRouter;