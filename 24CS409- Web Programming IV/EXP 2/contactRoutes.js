
import express from "express";

import authMiddleware from "../middleware/authMiddleware.js";

import {
  getContacts,
  createContact,
  updateContact,
  deleteContact,
} from "../controllers/contactController.js";

const router = express.Router();

router.use(authMiddleware);

router.get("/", getContacts);
router.post("/", createContact);
router.put("/:id", updateContact);
router.delete("/:id", deleteContact);

export default router;
