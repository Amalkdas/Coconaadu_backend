const mongoose = require('mongoose')


const eventschema = new mongoose.Schema({

    eventimage:{
        type:String,
        required:true
    },
    price:{
      type:Number,
      default:50
    },

     title: {
        type:String,
        required:true
     },
    location:{
        type:String,
        required:true
     },
    locationurl: {
        type:String,
        required:true
     },
    date: {
        type:String,
        required:true
     },
    startingtime: {
        type:String,
        required:true
     },
    endingtime: {
        type:String,
        required:true
     },
    numberofparticipants: {
        type:Number,
        required:true
    },
    description: {
        type:String,
        required:true
     },
    district: {
        type:String,
        required:true
     },
    category: {
        type:String,
        required:true
     },
    plan: {
        type:String,
        required:true
     },
     joinedparticipants:[
        {
            username:{type:String,
                required:true
            }
            ,
            email:{
                type:String,
                required:true
            },
            id:{
               type:String,
               required:true
            }
        }
     ],
     noofparticipantsjoined:{
        type:Number,
        default:0
        
     },
     createdby:{
        useremail:{type:String,required:true},
        username:{type:String,required:true},
        userid:{type:String,required:true}
     },
     status:{
        type:String,
        default:"pending"
     },
     response:{
        type:String,
        default:""
     }

})

const events = mongoose.model('events',eventschema)

module.exports = events