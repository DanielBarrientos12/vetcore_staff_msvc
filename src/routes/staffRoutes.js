import express from "express";
import {
    createStaff,
    getAllStaff,
    getStaffById,
    updateStaff,
    setAvailability
} from "../controllers/staffController.js";

const router = express.Router();

// CRUD Routes
router.post("/", createStaff);
router.get("/", getAllStaff);
router.get("/:id", getStaffById);
router.put("/:id", updateStaff);

// Availability Routes
router.post("/:id/availability", setAvailability);

export default router;
