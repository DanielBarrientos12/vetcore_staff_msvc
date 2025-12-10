import Staff from "./Staff.js";
import Availability from "./Availability.js";

// Associations
Staff.hasMany(Availability, { foreignKey: "staffId", as: "availabilities" });
Availability.belongsTo(Staff, { foreignKey: "staffId", as: "staff" });

console.log("Associations defined");
