const jsonwebtoken = require('jsonwebtoken')


const adminjwtmiddleware = (req,res,next)=>{
    console.log("Its reaching here");
    

    const token = req.headers['authorization'].split(' ')[1]

    if(!token){
        console.log("Undefined token");
        return res.status(401).json({ message: "Missing authorization header" });
        
    }
    try{

        const verifytoken = jsonwebtoken.verify(token,process.env.SECRET_KEY)
req.payload = verifytoken
       const {email} =  verifytoken

       if(email === "admin@gmail.com"){
        next()
       }
       else{
        res.status(409).json("Admin not found")
       }

    }
    catch(err){
        res.status(401).json("unauthorized access")
    }
}

module.exports = adminjwtmiddleware