const mongoose = require("mongoose");

const healthCheck = async (req, res) => {
  const startTime = Date.now();

  try {
    // Check MongoDB connection
    let database = {
      status: "disconnected",
      connected: false,
    };

    if (mongoose.connection.readyState === 1) {
      try {
        await mongoose.connection.db.admin().ping();

        database = {
          status: "connected",
          connected: true,
        };
      } catch (error) {
        database.status = "unavailable";
      }
    }

    // Overall health
    const isHealthy = database.connected;

    return res.status(isHealthy ? 200 : 503).json({
      success: isHealthy,
      server: {
        status: "running",
        uptime: `${Math.floor(process.uptime())} seconds`,
      },
      database,
      network: {
        status: "request_received",
        message: "Backend successfully received your request",
      },
      responseTime: `${Date.now() - startTime} ms`,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Health check failed",
      error: error.message,
      timestamp: new Date().toISOString(),
    });
  }
};

module.exports = { healthCheck };