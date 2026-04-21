const app = require("./src/app");
const connectDatabase = require("./src/config/db");
const { env } = require("./src/config/env");

const startServer = async () => {
  try {
    await connectDatabase();
    app.listen(env.port, () => {
      console.log(`Backend running on port ${env.port}`);
    });
  } catch (error) {
    console.error("Database connection failed, but starting server anyway:", error.message);
    app.listen(env.port, () => {
      console.log(`Backend running on port ${env.port} (without database)`);
    });
  }
};

startServer();
