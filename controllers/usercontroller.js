const express = require("express");
const users = require("../model/usermodel");

const jsonwebtoken = require("jsonwebtoken");
const bcrypt = require("bcrypt");
const events = require("../model/eventmodel");

exports.registercontroller = async (req, res) => {
  const { username, email, password } = req.body;
  const lowercaseemail = req.body.email.toLowerCase();
  const date = new Date();
  const registered = date.toLocaleDateString("en-US", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

  try {
    const existinguser = await users.findOne({
      $or: [
        { email: lowercaseemail },
        { username: { $regex: `^${username}$`, $options: "i" } },

        // / ^ anchors the match to the strt of string , i makes case insensitive ,
      ],
    });

    if (existinguser) {
      if (existinguser.email.toLowerCase() === lowercaseemail) {
        res.status(409).json("User already exists");
        return;
      } else if (
        existinguser.username.toLowerCase() === username.toLowerCase()
      ) {
        res.status(409).json("Username already taken");
        return;
      }
    } else {
      const hashedpassword = await bcrypt.hash(password, 10);
      // A hash is a one-way transformation of data—usually a string like a password—into a fixed-length, scrambled output.
      //hashes the password
      //number 10 used here - - Salt rounds determine how many times the hashing algorithm runs internally.

      const newuser = new users({
        username,
        email: lowercaseemail,
        password: hashedpassword,
        registered: registered,
      });

      await newuser.save();

      return res.status(200).json(newuser);
    }
  } catch (err) {
    res.status(500).json(err);
  }
};

//login
exports.logincontroller = async (req, res) => {
  const { email, password } = req.body;
  console.log("recieved");
  
  try {
    const existinguser = await users.findOne({ email });

    if (existinguser) {
      const passowordchecksuccess = await bcrypt.compare(
        password,
        existinguser.password
      );
      if (passowordchecksuccess) {
        const username = existinguser.username;

        await users.updateOne({ email }, { $set: { lastlogin: new Date() } });

        const updateduser = await users.findOne({ email }).lean();

        const token = jsonwebtoken.sign(
          { email: email, username: username, id: existinguser._id },
          process.env.SECRET_KEY
        );

        res.status(200).json({ updateduser, token });
      } else {
        res.status(401).json("Invalid credentials provided.");
      }
    } else if (!existinguser) {
      res.status(409).json("User Doesn't exist");
    }
  } catch (err) {
    res.status(500).json(err);
  }
};

//google login

exports.googlelogincontroller = async (req, res) => {
  const { email, profile, username, password } = req.body;
  try {
    const existinguser = await users.findOne({ email: email });

    if (existinguser) {
      const token = jsonwebtoken.sign(
        {
          username: existinguser.username,
          email: email,
          id: existinguser._id,
        },
        process.env.SECRET_KEY
      );

      return res.status(200).json({ user: existinguser, token });
    } else {
      const newuser = new users({
        username: username,
        email: email,
        profile: profile,
        usinggoogleauth: true,
      });

      await newuser.save();

      const token = jsonwebtoken.sign(
        {
          username: username,
          email: email,
          id: newuser._id,
        },
        process.env.SECRET_KEY
      );

      return res.status(200).json({ user: newuser, token });
    }
  } catch (err) {
    console.error("Google login error:", err.stack || err.message || err);

    res.status(500).json({ message: err });
  }
};

// updateuserpassword

exports.updateuserpasswordcontroller = async (req, res) => {
  const { id } = req.payload;
  // console.log(req.payload);
  // console.log(req.body);

  try {
    const { password, newpassword } = req.body;

    const updatinguser = await users.findOne({ _id: id });

    if (updatinguser) {
      // console.log(updatinguser.password);
      //  console.log("Type of newpassword:", typeof newpassword);
      if (updatinguser.usinggoogleauth === true) {
        

      
          const hashpasssword = await bcrypt.hash(newpassword, 10);
          const updated = await users.findOneAndUpdate(
            { _id: id },
            {
              $set: {
                password: hashpasssword,
                usinggoogleauth: false,
              },
            },
            { new: true }
          );

          return res.status(200).json(updated);
        
      } else if (updatinguser.usinggoogleauth === false) {

        console.log("Comparing current password:", password);
        const isoldpasswordsame = await bcrypt.compare(
          password,
          updatinguser.password
        );

        const isnewandoldpassame = await bcrypt.compare(
          newpassword,
          updatinguser.password
        );

        if (isoldpasswordsame) {
          if (isnewandoldpassame) {
            return res
              .status(402)
              .json(
                "Your new password must be different from your current password"
              );
          } else {
            const hashpasssword = await bcrypt.hash(newpassword, 10);

            const updated = await users.findOneAndUpdate(
              { _id: id },
              {
                $set: {
                  password: hashpasssword,
                },
              },
              { new: true }
            );

            return res.status(200).json(updated);
          }
        } else {
          return res
            .status(409)
            .json(
              "We couldn’t verify your current password. Please double-check and try again."
            );
        }
      }
    } else {
      return res.status(402).json({ message: "User not found" });
    }
  } catch (err) {
    return res
      .status(500)
      .json({ message: err.message || "Internal Server Error" });
  }
};

// update useronly

exports.updateuseronlycontroller = async (req, res) => {
  // console.log("Incoming payload:", req.payload); // should contain id
  console.log("Request body:", req.body);
  console.log(req.file);
  console.log(req.payload);



  // should contain email, username, bio, profile
  const { id } = req.payload;
  const { email, username, bio, profile } = req.body;

  const pro = req.file ? req.file.filename : profile;
  try {
    const updateduser = await users.findOneAndUpdate(
      { _id: id },
      { email: email, username: username, bio: bio, profile: pro },
      { new: true }
    );
    res.status(200).json(updateduser);

    await events.updateMany({ "createdby.userid" : id},
      {
        $set :{

          username: username,
          useremail : email,
          

        }
      }
    
    )
  } catch (err) {
    res.status(500).json({ message: err });
  }
};

//getuser

exports.getusercontroller = async (req, res) => {
  const { email, username, id } = req.payload;
  try {
    const user = await users.findOne({ _id: id });
    res.status(200).json(user);
  } catch (err) {
    res.status(500).json({ message: err });
  }
};

// updateuser

exports.updateusercontroller = async (req, res) => {
  const { newusername, newemail, profile } = req.body;

  const { id, email } = req.payload;

  const pic = req.file ? req.file.filename : profile;

  try {
    // now update userdata

    const updateduser = await users.findOneAndUpdate(
      { _id: id },
      {
        username: newusername,
        email: newemail,

        profile: pic,
      },
      { new: true }
    );

    res.status(200).json(updateduser);
  } catch (err) {
    res.status(500).json({ message: err });
  }
};

// ---------------------------------admin-----------------------------------------------

// adminpassword

exports.newpasswordcontroller = async (req, res) => {
  const { newpassword, password } = req.body;
  const { email, id } = req.payload;
  try {
    const user = await users.findOne({ _id: id });
    if (user) {
      const ispasswordsame = await bcrypt.compare(password, user.password);

      if (ispasswordsame) {
        if (password === newpassword) {
          res
            .status(400)
            .json({ message: "New password can't be the same as current." });
        } else {
          const newhashed = await bcrypt.hash(newpassword, 10);
          const update = await users.findOneAndUpdate(
            { _id: id },
            { password: newhashed },
            { new: true }
          );
          res.status(200).json({ password, message: "Successfully updated" });
        }
      } else {
        res
          .status(401)
          .json({ message: "current password Doesn't match our records" });
      }
    }
  } catch (err) {
    res.status(500).json({ message: err });
  }
};

// getalluserscontroller

exports.getalluserscontroller = async (req, res) => {
  const { email } = req.payload;
  try {
    const allusers = await users.find({
      email: { $ne: email },
    });
    res.status(200).json(allusers);
  } catch (er) {
    res.status(500).json({ mesage: err });
  }
};


exports.getallusersnumbercontroller = async(req,res)=>{
  try{

    const alluserslength = await users.find({
      email : { $ne : "admin@gmail.com"}
    })
    res.status(200).json(alluserslength)

  }
  catch(err){
    res.status(500).json({message : err})
  }
}

// usercraeted dta for the graph for users created from last 30 days

exports.getcreatedatcontroller= async(req,res)=>{
  try{

    const thirtydaysago = new Date()
// queies and gives users who regstered dtae is between 30 days before from the current date
// and gives the date field only
    thirtydaysago.setDate(thirtydaysago.getDate() - 30)
    //rounding midnight and all
    thirtydaysago.setHours(0, 0, 0, 0);
    const usergraph = await users.find({

      $and : [{registered : { $gte : thirtydaysago}},{email : { $ne : "admin@gmail.com"}}]

      
      
    }).select('registered')

    //usec counting and formatting to get how many users signed each day.

    // tally registration each day  like maybe on november 6 one registered , and if other count goes to 2

    const newmap = new Map()
// we neeed to make them each in yy-mm-dd format
    usergraph.forEach(user=>{

      const registrationdate = new Date(user.registered)
      const datestr = registrationdate.toISOString().slice(0,10)

        // now the min function o count
//first cheks te new date , if its new sets count 1 , if it comes gain , count -2
  newmap.set(datestr , (newmap.get(datestr) || 0) + 1 )
    })

    const labels = []
    const data = []
    const newdate = new Date(thirtydaysago)

    for(i=0;i<30;i++){

      const dateStr = newdate.toISOString().slice(0, 10);

      labels.push(newdate.toLocaleDateString('en-US',{ month: 'short', day: 'numeric' }))

      data.push(newmap.get(dateStr) || 0)

      newdate.setDate(newdate.getDate()+1)
      
    }

  
res.status(200).json({labels,data})
  }
  catch(err){
    res.status(500).json({message : err})
  }
}
