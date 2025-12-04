import express from "express"
import dot from "dotenv"
import helmet from "helmet"
import cors from "cors"
import cookieParser from "cookie-parser"
import connectDB from "./mongodb/mongodb.js"
import authRouter from "./routes/auth.routes.js"
import postRouter from "./routes/post.route.js"

const app = express()
dot.config()
app.use(cors())
app.use(helmet())
app.use(cookieParser())
app.use(express.json())
app.use(express.urlencoded({extended: true}))
const port = process.env.PORT

app.get("/", (req, res) =>{
    res.send("welcome to backend server auth")
})

app.use("/api/auth", authRouter)
app.use("/api/post", postRouter)
connectDB()
app.listen(port, ()=>{
    console.log(`The server is running on localhost:${port}`);    
})