import { DataTypes } from "sequelize";
import { sequelize } from "../db.js";

const Availability = sequelize.define("Availability", {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
    },
    staffId: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: "staff",
            key: "id",
        },
    },
    dayOfWeek: {
        type: DataTypes.INTEGER, // 0=Sunday, 6=Saturday
        allowNull: false,
        validate: {
            min: 0,
            max: 6,
        },
    },
    startTime: {
        type: DataTypes.TIME,
        allowNull: false,
    },
    endTime: {
        type: DataTypes.TIME,
        allowNull: false,
    },
}, {
    tableName: "availabilities",
    timestamps: false,
});

export default Availability;
