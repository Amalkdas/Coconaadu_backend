const express = require('express')

const mongoose = require('mongoose')


const userschema = new mongoose.Schema({
    username:{
        type:String,
        required:true
    },
    email:{
        type:String,
        required:true
    },
    password:{
        type:String,
        required: function (){
            return !this. usinggoogleauth
        }
    },
    isAdmin:{
        type:Boolean,
        default:false
    },
    lastlogin:{
        type:Date,
        default:null
    },
    profile:{
        type:String,
        default:""
    },
    registered:{
        type:String,
        default:""
    }
    , bio:{
        type:String,
        default:""
    },
    usinggoogleauth:{
        type:Boolean,
        default:false

    }
})


const users = mongoose.model('users',userschema)

module.exports = users

