// ================================
// PURE NODE.JS + SOCKET.IO SERVER
// ================================
const http = require("http");
const { Server } = require("socket.io");

// Create HTTP server
const server = http.createServer((req, res) => {

    // ============================================================
    // 1) ORDER STATUS CHANGE (for user)
    // ============================================================
    if (req.method === "POST" && req.url === "/order-status-change") {

        let body = "";
        req.on("data", chunk => body += chunk.toString());

        req.on("end", () => {
            try {
                const data = JSON.parse(body);
                const { user_id, order_id, status } = data;

                if (!user_id || !order_id || !status) {
                    res.writeHead(400, { "Content-Type": "application/json" });
                    return res.end(JSON.stringify({ status: false, message: "Missing parameters" }));
                }

                // Emit to specific USER ROOM
                io.to(`user_${user_id}`).emit("order_status_updated", {
                    order_id,
                    status
                });

                res.writeHead(200, { "Content-Type": "application/json" });
                return res.end(JSON.stringify({
                    status: true,
                    message: `Order ${order_id} status sent to user ${user_id}`
                }));

            } catch (err) {
                res.writeHead(500, { "Content-Type": "application/json" });
                return res.end(JSON.stringify({ status: false, message: err.message }));
            }
        });

        return;
    }

    // ============================================================
    // 2) NEW ORDER SAVE (for admin)
    // ============================================================
    if (req.method === "POST" && req.url === "/order-save") {

        let body = "";
        req.on("data", chunk => body += chunk.toString());

        req.on("end", () => {
            try {
                const data = JSON.parse(body);
                const { admin_id, status, order_id, message, data: orderData } = data;

                if (!admin_id || !order_id) {
                    res.writeHead(400, { "Content-Type": "application/json" });
                    return res.end(JSON.stringify({ status: false, message: "Missing parameters" }));
                }

                // Emit Full Payload to ADMIN ROOM
                io.to(`admin_${admin_id}`).emit("new_order_received", {
                    status,
                    order_id,
                    message,
                    data: orderData
                });

                res.writeHead(200, { "Content-Type": "application/json" });
                return res.end(JSON.stringify({
                    status: true,
                    message: `Order ${order_id} delivered to admin ${admin_id}`
                }));

            } catch (err) {
                res.writeHead(500, { "Content-Type": "application/json" });
                return res.end(JSON.stringify({ status: false, message: err.message }));
            }
        });

        return;
    }
    
    
    // ============================================================
    // 3) User Arrival Change (for admin)
    // ============================================================
    if(req.method === "POST" && req.url === "/user-arrival-change") {

        let body = "";
        req.on("data", chunk => body += chunk.toString());

        req.on("end", () => {
            try {
                const data = JSON.parse(body);
                const { admin_id, payload } = data;

                if (!admin_id || !payload) {
                    res.writeHead(400, { "Content-Type": "application/json" });
                    return res.end(JSON.stringify({ status: false, message: "Missing parameters" }));
                }

                // Emit the exact payload to admin room
                io.to(`admin_${admin_id}`).emit("user_arrival_status_updated", payload);

                res.writeHead(200, { "Content-Type": "application/json" });
                return res.end(JSON.stringify({
                    status: true,
                    message: `Payload delivered to admin ${admin_id}`
                }));

            } catch (err) {
                res.writeHead(500, { "Content-Type": "application/json" });
                return res.end(JSON.stringify({ status: false, message: err.message }));
            }
        });

        return;
    }
    
    // ============================================================
    // 4) USER LOCATION UPDATE (for admin)
    // ============================================================
    if(req.method === "POST" && req.url === "/user-location-update") {

        let body = "";
        req.on("data", chunk => body += chunk.toString());

        req.on("end", () => {
            try {
                const data = JSON.parse(body);
                const { admin_id, payload } = data;

                if (!admin_id || !payload) {
                    res.writeHead(400, { "Content-Type": "application/json" });
                    return res.end(JSON.stringify({ status: false, message: "Missing parameters" }));
                }

                // Emit to admin room
                io.to(`admin_${admin_id}`).emit("user_location_update", payload);

                res.writeHead(200, { "Content-Type": "application/json" });
                return res.end(JSON.stringify({
                    status: true,
                    message: `User location emitted to admin ${admin_id}`
                }));

            } catch (err) {
                res.writeHead(500, { "Content-Type": "application/json" });
                return res.end(JSON.stringify({ status: false, message: err.message }));
            }
        });

        return;
    }

    // Default Route
    res.writeHead(200, { "Content-Type": "text/plain" });
    res.end("Socket.io server running");
});

// ================================
// SOCKET.IO SERVER
// ================================
const io = new Server(server, {
    cors: {
        origin: "*",
        methods: ["GET", "POST"]
    }
});

// Socket connections
io.on("connection", (socket) => {
    console.log("Socket connected:", socket.id);

    // User joins USER ROOM
    socket.on("join_user_room", (user_id) => {
        console.log(`User Joined: user_${user_id}`);
        socket.join(`user_${user_id}`);
    });

    // Admin joins ADMIN ROOM
    socket.on("join_admin_room", (admin_id) => {
        console.log(`Admin Joined: admin_${admin_id}`);
        socket.join(`admin_${admin_id}`);
    });

    socket.on("disconnect", () => {
        console.log("Socket disconnected:", socket.id);
    });
});

// Start server
// server.listen(3000, () => {
//     console.log("Socket server running on port 3000");
// });

server.listen(3000, '0.0.0.0', () => {
  console.log('Socket server running on port 3000');
});
