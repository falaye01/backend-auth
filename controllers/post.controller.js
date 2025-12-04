import Post from "../models/post.model.js"
import postSchema from "../middlewares/validator.js"
export const getPost = async(req, res)=>{
    const {page} = req.query
    const postPerPage = 10
    try {
        let pageNumber = 0
        if(page <= 1){
            pageNumber = 0

        }else{
            pageNumber = page -1
        }
        const post = await Post.find().sort({createdAt: -1}).skip(pageNumber * postPerPage).limit(postPerPage).populate({path: "userId", select: "email"})
        if(!post){
            return res.status(404).json({success: false, message: "no post "})
        }
        return res.status(200).json({success: true, data: post})
        
    } catch (error) {
        console.log(error);
        
    }
}

export const createPost = async(req, res)=>{
    const {title, description,  userId} = req.body
    try {
        const { error } = postSchema.validate({ title, description, userId});
        if (error) {
        return res.status(400).json({ success: false, message: error.details[0].message });
        }
        const newPost = new Post({
            title,
            description,
            userId
        })
        await newPost.save()
        return res.status(200).json({success: true, data: newPost})
    } catch (error) {
        console.log(error);
    }
}