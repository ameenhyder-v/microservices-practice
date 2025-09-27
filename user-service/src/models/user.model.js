import mongoose from "mongoose";


const userSchema = mongoose.Schema({
    Name: {
        type: String,
        required: true
    },
    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true
    },
    password: {
        type: String,
        required: true
    }
}, {
    timeStamp: true
}
);


const User = mongoose.model("User", userSchema);

export default User;
