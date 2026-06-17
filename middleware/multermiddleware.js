const multer = require('multer')

const storage = multer.diskStorage({


    destination:(req,file,callback)=>{
        callback(null,"./imguploadfile")
    },
    filename:(req,file,callback)=>{
        //call back - process completed
        callback(null,`Image - ${file.originalname}`)
        // null - no error occurred
    }
})

const fileFilter =  (req,file,callback)=>{
    

    if(file.mimetype==='image/jpeg' ||  file.mimetype==='image/png' || file.mimetype==='image/webp'){
        callback(null,true)
    }
    else{
        callback(new Error("This type of file not allowed"),false)
    }
}


const multerconfig = multer({
    storage,fileFilter
})

module.exports = multerconfig