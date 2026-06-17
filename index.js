//loads env avriables from env file


require('dotenv').config()

//express
const express = require('express')

const chat = require('./model/Chatmodel')




//server

const server = express()

//cors
const cors = require('cors')
//middleware express.json

// import routes
const routes = require('./router')

// http

const http = require('http') //built in http modile
// server ofr socket

const {Server} = require('socket.io') //chat server

// use al lof em

const middleware = require('./middleware/jwtmiddleware')
const multerconfig = require('./middleware/multermiddleware')

// multer


// connection
require('./connection')

//cross origin resource sharing
server.use(cors({
    origin: ['http://localhost:5174', 'https://coconaadu-frontend.vercel.app'],
    credentials: true

}))
//parses incoming requests
server.use(express.json())
//use routes
server.use(routes)

//for the image

server.use('/eventimagepath',express.static('./imguploadfile'))

// -----------------------------------


// chat setup

//express app wrap using httpserver \\ esentail fro handlin connectioosn nd all
// because socket.io needs to wrap using raw https erver
const httpserver = http.createServer(server)

//niw e ttch the socket  into ne whhtt server
//craete socket server and connected to the htppserevr which is one and only serer
//now chat and http request works on the same port
//io is the socket server using the http server that can handle both the http request as well as chat
const io = new Server( httpserver , {
    cors:{
        origin : [ 'https://coconaadu-frontend.vercel.app' , 'http://localhost:5174'],
        methods:['GET','POST']
    }
})
//this runs verytime auser joins , specific id will be given
io.on('connection',(socket)=>{
    console.log(`user connected : ${socket.id}` );
//this is alistener , also client should sent event id
   socket.on('join_event', async (eventid) => { 
    try {
        //we chacke if the id is still in the room
        if (!socket.rooms.has(eventid)) {
            socket.join(eventid);
            console.log(` User ${socket.id} joined room ${eventid}`);
        } else {
            console.log(` User ${socket.id} already in room ${eventid}. Skipping join.`);
        }
        
        // 2. fetch histiry
        // Ensure 'chat' is the correct Mongoose model
        const messages = await chat.find({ eventid }).sort({ timestamp: 1 });
        
        // 3. emit the history to the user
    //    onlu use socket.emit to send to specific user
        socket.emit('load_messages', messages);
      

    } catch (err) {
        console.error("err loading", err.message, err);
    }
});

    socket.on('send_message',(data)=>{
      //this is th elive smessages be stored in the db and broadcasted live to the te mebers

        try {
        const currentChat = new chat({
            eventid: data.eventid,
            sender: data.sender,
            message: data.message
        });

        currentChat.save()
            .then(savedChat => {
               //send this all the chats ro the joine menbers also
                io.to(savedChat.eventid).emit('message_recieved', savedChat);
                console.log(" Message saved and broadcasted:", savedChat._id);
            })
            .catch(err => {
                console.error("didnt saved:", err.message);
            });
            
    } catch (err) {
        console.error(" err");
    }

        //and broadcasts
    });

    socket.on('disconnect',()=>{
        console.log('user disconncetd');
        
    })
    
})






const PORT = process.env.PORT || 4000 

httpserver.listen(PORT,()=>{
    console.log(`server is lstening to the port ${PORT}`);
    
})

