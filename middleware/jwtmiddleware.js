const jsonwebtoken = require('jsonwebtoken')

const jwtmiddleware=async(req,res,next)=>{

    const tokenrequest = req.headers['authorization'].split(' ')[1]
    //split 'Bearer euurhfure' makes tthe string into an array ['Bearer' , 'gedhgehdgehf'] and [1] takes the second element

    console.log(tokenrequest);
    
     try{

        if(tokenrequest){

            const jwttoken = jsonwebtoken.verify(tokenrequest,process.env.SECRET_KEY)

            //after verified the token , the token contains the data we embedded while signing up the token
            // so we get that details object with key and value pairs // so all requests coming can access this info

            req.payload = jwttoken
            console.log(req.payload);
            next()
            

        } }
    catch(err){
        res.status(500).json(err)
    }

}

module.exports = jwtmiddleware