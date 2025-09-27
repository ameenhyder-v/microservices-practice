import dotenv from "dotenv";
import express from "express";
import connectDB from "./config/db.js";
import Task from "./models/task.model.js";
import amqp from "amqplib";


dotenv.config();
const app = express();
const PORT = process.env.PORT || 3998;

connectDB();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// app.get("/", (req, res) => {
//     res.status(200).json("hello to user");
// });

let channel, connection;

async function connectRabbitMqWithRetry(retries = 5, delay = 4000) {
    while (retries) {
        try {
            connection = await amqp.connect("amqp://rabbitmq");
            channel = await connection.createChannel();
            await channel.assertQueue("task_created");
            console.log("connected to rabbitMQ");
            return;
        } catch (error) {
            console.log("error on rabbitmq connection", error);
            retries--;
            console.log("Retrying again: ", retries);
            await new Promise(res => setTimeout(res, delay));

        }
    }
}

app.get("/get-all-task", async (req, res) => {
    try {
        const tasks = await Task.find();
        res.status(200).json(tasks);
    } catch (error) {
        console.log("error on get all task: ",error.message);
    }    
})

app.post("/task", async (req, res) => {
    const { title, description, userId } = req.body;
    try {
        const task = new Task({ title, description, userId});
        await task.save();

        const message = { taskId: task._id, userId, title};
        if(!channel) {
            return res.status(503).json({error: "rabbitMQ not connected"})
        }
        
        channel.sendToQueue("task_created", Buffer.from(
            JSON.stringify(message)
        ));

        res.status(201).json(task)

    } catch (error) {
        console.log("error in the task adding", error.message);
        res.status(500).json("internal server error");
    }
})


app.listen(PORT, () => {
    console.log("task service running on ", PORT)
    connectRabbitMqWithRetry()
})