import mongoose from "mongoose";

const taskSchema = mongoose.Schema({
    title: {
        type: String,
    },
    description: {
        type: String,
    },
    userId: {
        type: String,
        required: true
    },
}, {
    timeStamp: true
}
)

const Task = mongoose.model("Task", taskSchema)
export default Task;