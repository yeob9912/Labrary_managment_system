import { Router } from "express";

import {
    addBookController,
    deleteBookController,
    updateBookController,
    getBookByTitleController,
    getBookByIdController,
    getAllBooksController
} from "../controller/bookController.js";

import authMiddleware from "../middleware/authMiddleware.js";
import authorizeRoles from "../middleware/authorizeRoles.js";

const router = Router();

// Add a book: Admin only
router.post(
    "/",
    authMiddleware,
    authorizeRoles("admin"),
    addBookController
);

// Get all books: Students and admins
router.get(
    "/",
    authMiddleware,
    authorizeRoles("student", "admin"),
    getAllBooksController
);

// Search by title: Students and admins
router.get(
    "/search",
    authMiddleware,
    getBookByTitleController
);

// Get book by ID: Students and admins
router.get(
    "/:id",
    authMiddleware,
    getBookByIdController
);

// Update a book: Admin only
router.put(
    "/:id",
    authMiddleware,
    authorizeRoles("admin"),
    updateBookController
);

// Delete a book: Admin only
router.delete(
    "/:id",
    authMiddleware,
    authorizeRoles("admin"),
    deleteBookController
);

export default router;