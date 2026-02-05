const express = require('express')
const app = express();
const usermodel=require('./models/user')
const postmodel=require('./models/post')    

app.get('/',(req,res)=>{
    res.send("hello world")
})
app.get('/create', async (req,res)=>{
   let user1 =  await usermodel.create({
    username:"riddhi",
    email:"riddhi@gmail.com",
    age:22
   })
   res.send(user1);
})
app.get('/create/post', async (req,res)=>{
     let post1 = await postmodel.create({
    postdata:"this is my first post",
    userId:"69844566c999c874bc498036"  
})
let user = await usermodel.findById("69844566c999c874bc498036")
user.post.push(post1._id)
await user.save()
res.send({user,post1})

})



app.listen(3000,()=>{
    console.log("server is running on port 3000")
}
)