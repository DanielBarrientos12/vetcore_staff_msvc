import Staff from "../models/Staff.js";
import Availability from "../models/Availability.js";
import { publishEvent } from "../config/rabbitmq.js";

// Create new Staff member
export const createStaff = async (req, res) => {
    try {
        const { firstName, lastName, email, phone, address, role, specialization } = req.body;

        // Basic validation
        if (!firstName || !lastName || !email || !role) {
            return res.status(400).json({ message: "Missing required fields" });
        }

        const newStaff = await Staff.create({
            firstName,
            lastName,
            email,
            phone,
            address,
            role,
            specialization: role === "veterinarian" ? specialization : null,
        });

        // Publish event for Auth Service to create credentials
        await publishEvent("staff.created", {
            id: newStaff.id,
            email: newStaff.email,
            role: newStaff.role,
            firstName: newStaff.firstName,
            lastName: newStaff.lastName,
        });

        res.status(201).json(newStaff);
    } catch (error) {
        console.error(error);
        if (error.name === "SequelizeUniqueConstraintError") {
            return res.status(400).json({ message: "Email already in use" });
        }
        res.status(500).json({ message: "Error creating staff member", error: error.message });
    }
};

// Get all Staff (with filters)
export const getAllStaff = async (req, res) => {
    try {
        const { role, email } = req.query;
        const where = {};
        if (role) where.role = role;
        if (email) where.email = email;

        // Only return active staff by default, unless specific query? 
        // Usually admin wants to see all. Let's return all for now.

        const staffList = await Staff.findAll({
            where,
            include: [{ model: Availability, as: "availabilities" }]
        });
        res.json(staffList);
    } catch (error) {
        res.status(500).json({ message: "Error fetching staff", error: error.message });
    }
};

// Get Staff by ID
export const getStaffById = async (req, res) => {
    try {
        const staff = await Staff.findByPk(req.params.id, {
            include: [{ model: Availability, as: "availabilities" }],
        });
        if (!staff) return res.status(404).json({ message: "Staff not found" });
        res.json(staff);
    } catch (error) {
        res.status(500).json({ message: "Error fetching staff details", error: error.message });
    }
};

// Update Staff Profile (RF5)
export const updateStaff = async (req, res) => {
    try {
        const { id } = req.params;
        const { firstName, lastName, phone, address, specialization, isActive } = req.body;

        const staff = await Staff.findByPk(id);
        if (!staff) return res.status(404).json({ message: "Staff not found" });

        // Note: Email usually shouldn't be changed easily as it's the login identifier, 
        // or if changed, it needs auth sync. For now, we allow profile fields.

        await staff.update({
            firstName,
            lastName,
            phone,
            address,
            specialization: staff.role === "veterinarian" ? specialization : staff.specialization,
            isActive: isActive !== undefined ? isActive : staff.isActive,
        });

        // If deactivated, publish event
        if (isActive === false) {
            await publishEvent("staff.deactivated", { id: staff.id, email: staff.email });
        }

        res.json(staff);
    } catch (error) {
        res.status(500).json({ message: "Error updating staff", error: error.message });
    }
};

// Set Availability (Gap Fix)
export const setAvailability = async (req, res) => {
    try {
        const { id } = req.params;
        const { schedules } = req.body; // Array of { dayOfWeek, startTime, endTime }

        const staff = await Staff.findByPk(id);
        if (!staff) return res.status(404).json({ message: "Staff not found" });

        // Clear existing availability
        await Availability.destroy({ where: { staffId: id } });

        // Bulk create new availability
        if (schedules && schedules.length > 0) {
            const newSchedules = schedules.map(s => ({ ...s, staffId: id }));
            await Availability.bulkCreate(newSchedules);
        }

        const updated = await Staff.findByPk(id, {
            include: [{ model: Availability, as: "availabilities" }],
        });

        res.json(updated);
    } catch (error) {
        res.status(500).json({ message: "Error setting availability", error: error.message });
    }
};
