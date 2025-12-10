import Staff from "../models/Staff.js";

export const handleUserCreated = async (userData) => {
    try {
        console.log("-----------------------------------------");
        console.log("CONSUMER RECEIVED MESSAGE:");
        console.log(JSON.stringify(userData, null, 2));
        console.log("-----------------------------------------");

        const { email, fullname, roleName, telephone, address } = userData;

        // Map roles that should be in Staff
        const allowedRoles = ["admin", "veterinarian", "assistant", "receptionist"];

        if (!allowedRoles.includes(roleName)) {
            console.log(`Role ${roleName} is not a staff role. Ignoring.`);
            return;
        }

        // Check if already exists
        const existingStaff = await Staff.findOne({ where: { email } });
        if (existingStaff) {
            console.log("Staff member already exists for email:", email);
            return;
        }

        // Split name (approximation)
        const nameParts = fullname ? fullname.split(" ") : ["Unknown"];
        const firstName = nameParts[0] || "Unknown";
        const lastName = nameParts.slice(1).join(" ") || "Domain";

        // Create Staff
        const newStaff = await Staff.create({
            firstName,
            lastName,
            email,
            phone: telephone || null,
            address: address || null,
            role: roleName,
            isActive: true
        });

        console.log(`✅ Staff member created: ID ${newStaff.id} - ${newStaff.email}`);

    } catch (error) {
        console.error("❌ Error processing user.created in Staff Service:", error);
    }
};
