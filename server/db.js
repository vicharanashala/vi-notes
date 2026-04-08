const mongoose = require("mongoose");

let connectionPromise;

function connectToDatabase() {
  if (connectionPromise) {
    return connectionPromise;
  }

  const mongoUri = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/vi-notes";

  connectionPromise = mongoose.connect(mongoUri).then((connection) => {
    console.log(`MongoDB connected: ${connection.connection.host}/${connection.connection.name}`);
    return connection;
  });

  return connectionPromise;
}

module.exports = {
  connectToDatabase
};
