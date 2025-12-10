import { DataTypes } from "sequelize";
import { sequelize } from "../db.js";

const Staff = sequelize.define("Staff", {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
    },
    firstName: {
        type: DataTypes.STRING,
        allowNull: false,
    },
    lastName: {
        type: DataTypes.STRING,
        allowNull: false,
    },
    email: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true,
        validate: {
            isEmail: true,
        },
    },
    phone: {
        type: DataTypes.STRING,
        allowNull: true,
    },
    address: {
        type: DataTypes.STRING,
        allowNull: true,
    },
    role: {
        type: DataTypes.ENUM("admin", "veterinarian", "assistant", "receptionist"),
        allowNull: false,
    },
    specialization: {
        type: DataTypes.STRING,
        allowNull: true, // Only for vets
    },
    isActive: {
        type: DataTypes.BOOLEAN,
        defaultValue: true,
    },
}, {
    tableName: "staff",
    timestamps: true,
});

export default Staff;
