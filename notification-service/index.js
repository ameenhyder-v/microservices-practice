import amqp from "amqplib";

// Keep connection and channel in module scope
let connection, channel;

// Retry logic to connect to RabbitMQ
async function connectRabbitMQ(retries = 10, delay = 3000) {
    while (retries > 0) {
        try {
            connection = await amqp.connect("amqp://rabbitmq");
            channel = await connection.createChannel();
            await channel.assertQueue("task_created");
            console.log("✅ Connected to RabbitMQ and listening for messages");

            // Start consuming messages
            channel.consume("task_created", (msg) => {
                if (msg !== null) {
                    const taskData = JSON.parse(msg.content.toString());
                    console.log("📩 New Task Notification:", taskData);
                    channel.ack(msg);
                }
            });

            break; // Success → exit retry loop
        } catch (err) {
            console.error("❌ RabbitMQ not ready, retrying... attempts left:", retries - 1);
            retries--;
            await new Promise(res => setTimeout(res, delay));
        }
    }

    // Exit if all retries failed
    if (!connection || !channel) {
        console.error("❌ Could not connect to RabbitMQ. Exiting...");
        process.exit(1);
    }
}

// Graceful shutdown
process.on("SIGINT", async () => {
    console.log("🛑 Closing RabbitMQ connection...");
    if (channel) await channel.close();
    if (connection) await connection.close();
    process.exit(0);
});

// Start the service
connectRabbitMQ();
