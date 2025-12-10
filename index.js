import express from "express";
import dotenv from "dotenv";
import { sequelize, testConnection } from "./src/db.js";
import staffRoutes from "./src/routes/staffRoutes.js";
import { connectRabbitMQ, closeConnection } from "./src/config/rabbitmq.js";
import "./src/models/associations.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3003;

// Middlewares
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Rutas
app.use("/api/staff", staffRoutes);

// Ruta de prueba
app.get("/", (req, res) => {
    res.json({ message: "Staff Service API funcionando correctamente" });
});

// Iniciar servidor y sincronizar base de datos
const startServer = async () => {
    try {
        // Probar conexión BD
        await testConnection();

        // Sincronizar modelos
        await sequelize.sync({ alter: true });
        console.log("Modelos sincronizados con la base de datos");

        // Conectar RabbitMQ
        try {
            await connectRabbitMQ();

            // Subscribe to user.created
            await import("./src/config/rabbitmq.js").then(async (module) => {
                const { subscribeToEvents } = module;
                const { handleUserCreated } = await import("./src/consumers/userConsumer.js");

                await subscribeToEvents("vetcore.events", "client.created", handleUserCreated);
                await subscribeToEvents("vetcore.events", "user.created.by.admin", handleUserCreated);
            });

        } catch (error) {
            console.warn("⚠️ Warning: RabbitMQ connection/subscription failed. Service will continue without event publishing/consuming.", error);
        }

        app.listen(PORT, () => {
            console.log(`Servidor Staff corriendo en http://localhost:${PORT}`);
        });
    } catch (error) {
        console.error("Error al iniciar el servidor:", error);
        process.exit(1);
    }
};

// Graceful Shutdown
process.on("SIGINT", async () => {
    console.log("\nCerrando servidor...");
    await closeConnection();
    process.exit(0);
});

process.on("SIGTERM", async () => {
    console.log("\nCerrando servidor...");
    await closeConnection();
    process.exit(0);
});

startServer();
