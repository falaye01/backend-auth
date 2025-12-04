import express from "express"
import { createPost, getPost } from "../controllers/post.controller.js"
import { identifier } from "../middlewares/identification.js"

const postRouter = express.Router()

postRouter.get("/", getPost)
postRouter.post("/create-post", identifier,  createPost)


export default postRouter