const mongoose = require('mongoose')

mongoose.connect(process.env.connectionstring).then((res)=>
    console.log("mongodb connected")).catch((err)=>{
        return err
    })
    