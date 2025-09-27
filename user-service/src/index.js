import dotenv from "dotenv";
import express from "express";
import connectDB from "./config/db.js";
import User from "./models/user.model.js";


dotenv.config();
const app = express();
const PORT = process.env.PORT || 3999;

connectDB();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));


app.post("/user/regester", async (req, res) => {
    try {
        const { name, email, password } = req.body;
        const user = new User({
            Name : name,
            email,
            password,
        })
        let saved = await user.save();

        if (saved) {
            res.status(200).json("user added");
        } else {
            res.status(400).json("error on adding user");
        }

    } catch (error) {
        console.log("error in add user", error.message);   
        res.status(500).json("internal server error");
    }
})

app.get("/get-users", async (req, res) => {
    try {
        let users = await User.find()
        res.status(200).json(users);
    } catch (error) {
        console.log(error);
    }
})

app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});
