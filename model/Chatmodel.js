const mongoose = require('mongoose')

const chatschema = new mongoose.Schema({


     eventid :{
        type:String,
        required:true
     },
      message:{
        type:String,
        required:true,

      },

      sender:{
        type:String,
        required:true

      },
      timestamp: {
        type:Date,
        default:Date.now
      }

})

const chat =  mongoose.model('chat',chatschema)

module.exports = chat


