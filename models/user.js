const mongoose = require('mongoose');
mongoose.connect('mongodb://127.0.0.1:27017/associationDbtest')
const userSchema= new mongoose.Schema({
    username:String,
    name:String,
    email:String,
    age:Number,
    password:String,
    posts:[{
        type : mongoose.Schema.Types.ObjectId,
         ref :'Post'}]
})
module.exports= mongoose.model('User',userSchema)
// Here’s what actually happens:
// 'User' is the model name → singular
// MongoDB automatically pluralizes it to create the collection name
// So MongoDB creates/uses a collection called users
// No magic from you. Mongoose does this by default.
// Mapping looks like this:
// Model name:   User
// Collection:  users
// Why does Mongoose pluralize it?
// Because:
// A model represents one document
// A collection stores many documents
// So:
// User → one user
// users → many users

// This keeps code readable and consistent.

// Where is the plural form actually used?

// Not in your code — inside MongoDB.

// When you do:

// User.find()


// Mongoose internally runs:

// db.users.find()


// You never write users yourself unless you want to.

