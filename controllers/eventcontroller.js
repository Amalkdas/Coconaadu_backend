const mongoose = require("mongoose");
const jwtmiddleware = require("../middleware/jwtmiddleware");
const events = require("../model/eventmodel");

exports.addeventcontroller = async (req, res) => {
  const {
    title,
    location,
    locationurl,
    date,
    startingtime,
    endingtime,
    numberofparticipants,
    description,
    district,
    category,
    plan,
  } = req.body;

  try {
    const existingevent = await events.findOne({
      "createdby.useremail": req.payload.email,
      date: date,
      title: { $regex: `^${title}$`, $options: "i" },
    });
    if (existingevent) {
      res.status(409).json("Event already exists");
    } else {
      const newevent = new events({
        eventimage: req.file.filename,
        title,
        location,
        locationurl,
        date,
        startingtime,
        endingtime,
        numberofparticipants,
        description,
        district,
        category,
        plan,
        createdby: {
          useremail: req.payload.email,
          username: req.payload.username,
          userid:req.payload.id
        },
      });

      await newevent.save();
      res.status(200).json("Successfully posted");
    }
  } catch (err) {
    console.error("AddEvent Error:", err);
    res.status(500).json({ message: err.message });
  }
};

exports.getalleventscontroller = async (req, res) => {
  const { search } = req.query;
  const { email } = req.payload;
  try {
    const allevents = await events.find({
      $and: [
        { district: { $regex: search, $options: "i" } },
        { "createdby.useremail": { $ne : email } },
        { status: { $eq : "approved" } },
      ],
    });
    res.status(200).json(allevents);
  } catch (err) {
    res.status(500).json({ message: err });
  }
};

// pending

exports.getpendingcontroller = async(req,res)=>{
  try{

    const pending = await events.find({
      status: "pending"
    })

    if(pending){
      res.status(200).json(pending)
    }
    else{
      res.status(200).json("none")
    }
   
    

  }
  catch(err){
    res.status(500).json(err)
  }
}

//getspecificeventcontroller

exports.getspecificeventcontroller = async (req, res) => {
  const { id } = req.params;
  //id has been sent fom frintend as params
  try {
    const specificevent = await events.findOne({ _id: id });
    //if find by id -accepts string just id
    //if find one - accepts {_id:id}
    res.status(200).json(specificevent);
  } catch (err) {
    res.status(500).json({ message: err });
  }
};

// gethomebooks

exports.gethomebookscontroller = async (req, res) => {
  try {
    const event = await events.find().sort({ _id: -1 }).limit(3);
    res.status(200).json(event);
  } catch (err) {
    res.status(500).json({ message: err });
  }
};





////main//


// -------------------------------------------------------------
//initialization
//guve backend power to hanlde payemnt , sessions
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);

exports.joineventcontroller = async(req,res)=>{

  const {email,username,id} = req.payload
  const {id : eventid} = req.params

  console.log("req.params.eventid:", eventid);
console.log("Type of eventid:", typeof eventid);



  try{

   const serverurl = 'http://localhost:4000' 

 

   const specevent = await events.findOne({_id:eventid})
const session = await stripe.checkout.sessions.create({

  payment_method_types : ['card'],
  mode:'payment',
  line_items : [
    {
      price_data:{
        currency:'inr',
         unit_amount: specevent.price * 100,

        product_data : {
          name : specevent.title,
          description: specevent.description
         
          

        }
        

      }
      ,
      quantity:1
    },

  ],
  customer_email:email,
  success_url: `https://coconaadu-backend.onrender.com/paymentsuccess`,
  cancel_url: `https://coconaadu-backend.onrender.com/paymenterror`,
   metadata:{

             location: specevent.location,
          category:specevent.category

          }

  
})


const event = await events.findOneAndUpdate({_id : eventid},{

$push : {


  joinedparticipants : {


    username : username,
    email: email,
    id:id
  }
}
,

$inc:{
  noofparticipantsjoined:1
}

},{
  new:true , runValidators: true
}
)
console.log(event);

res.status(200).json({ sessionUrl : session.url})
  }
  catch(err){
    console.log(err);
    
    res.status(500).json({message : err})
  }

}

// ----------------------------------------------







// joinedevents

exports.joinedeventscontroller = async(req,res)=>{
  const {id} = req.payload
  try{

    const joinedevents = await events.find({ "joinedparticipants.id" : { $eq : String(id)}})
    res.status(200).json(joinedevents)

  }
  catch(err){
    console.log(err);
    
    res.status(500).json({message : err})
  }
}



///leave event contrlller


exports.leaveeventcontroller = async(req,res)=>{

  const {id} = req.params 
  //this is the evnt id
  const {id:userid} = req.payload
  //this userid
  try{

    const leaveevent = await events.findOneAndUpdate({_id:id},{

      $pull : {

        joinedparticipants : { id : userid}
      }
      ,
      $inc : {

        numberofparticipants : 1

      }



    },{
      new:true
    })

    res.status(200).json("User Successfully left")

  }
  catch(err){
    res.status(500).json({message : err})
  }
}



// getalllivevents number

exports.geteventsnumbercontroller = async(req,res)=>{
  console.log("its reaching here");
  

  

  try{

    const livevents = await events.find({status : "approved"})
    res.status(200).json(livevents)

  }
  catch(err){
    console.log(err);
    
    res.status(500).json({message : err})
  }
}





















// getusereventstatuscontroller

exports.getusereventstatuscontroller = async(req,res)=>{
  const {email,id} = req.payload
  try{

    const eventstatus = await events.find({"createdby.useremail" : {$eq : email}})
    res.status(200).json(eventstatus)

  }
  catch(err){
    res.status(500).json({message : err})
  }
}

// deletevent

exports.deleteeventcontroller= async(req,res)=>{
  const {id} = req.params
  try{

    const deleteevent = await events.findByIdAndDelete(id)
    if(deleteevent){
        res.status(200).json("Successfully deleted")

    }
    else{
      res.status(400).json(err)
    }
  

  }
  catch(err){

    res.status(500).json({message : err})

  }
}












//admingetallevents

exports.admingetalleventscontroller = async (req, res) => {
  try {
    const allevents = await events.find({ status : { $eq : "pending"}});
    res.status(200).json(allevents);
  } catch (err) {
    res.status(500).json({ message: err });
  }
};

// getspecificeventadmincontroller
exports.getspecificeventadmincontroller = async (req, res) => {
  const { id } = req.params;
  try {
    const specificevent = await events.findOne({ _id: id });
    res.status(200).json(specificevent);
  } catch (err) {
    res.status(500).json({ message: err });
  }
};

// approve controller

exports.approvecontroller = async(req,res)=>{
  const {id} = req.params

  try{

    const event = await events.findByIdAndUpdate(id,{status:"approved"},{new:true})
    res.status(200).json("Approved sucessfully")

  }
  catch(err){
    res.status(500).json({message : err})
  }
}


// rejecteventcontroller

exports.rejecteventcontroller = async(req,res)=>{
  const {id} = req.params
  const {response , status} = req.body
  try{

    const rejectevent = await events.findByIdAndUpdate(id,{response : response , status},{new:true})
    res.status(200).json(rejectevent)

  }
  catch(err){
    res.status(500).json({message : err})
  }
}

//dmin event actegory


exports.geteventcategorycontroller= async(req,res)=>{
  try{

    const categories = await events.aggregate([
//groups the events with same category and give sthe counts of events having same category
//id is the groupin key
//groups into a each categry fo its won , like food , service and takes the count of each group
      { $group : { _id : "$category" , count : { $sum : 1}}},{$sort : { count : 1}}
      // and givesthe catgories i the descending format


    ])

    res.status(200).json(categories)

  }
  catch(err){
    res.status(500).json({message : err})

  }
}

// basedon districts

exports.basedondistrictcontroller = async(req,res)=>{
  try{

    const districts = await events.aggregate([
      {
        $group : { _id : { $toLower : "$district" }  , count : { 

          $sum : 1

        }}
      },{$sort : {count : 1}}
    ])

    res.status(200).json(districts)

  }
  catch(err){
    res.status(500).json({message : err})
  }
}
