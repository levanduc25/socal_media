const http = require("http");
const app = require("./app");
const initializeSocket = require("./config/socket");

const server = http.createServer(app);
initializeSocket(server);

const PORT = process.env.PORT 
server.listen(PORT, () => console.log(`Server running in port ${PORT}`));

