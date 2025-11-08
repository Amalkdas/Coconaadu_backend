const chat = require('../model/Chatmodel')

 


io.on('connection',(socket)=>{
    console.log("✅ New socket connected:", socket.id);
    

     socket.on('send_message' , async(data)=>{
        console.log("data recieved" , data);
        
    try{

        const currentchat = new chat({
            eventid : data.eventid,
            sender: data.sender,
            message:data.message
        })

        await currentchat.save()

          io.to(currentchat.eventid).emit('message_recieved', currentchat);

           console.log(currentchat);
           

    }
    catch(err){
     console.error("didnt saved:", err.message, err);
        
    }
});

  


socket.on('join_event', async(eventid)=>{
    try{
        socket.join(eventid)

    const messages = await chat.find({eventid}).sort({timestamp:1})
    socket.emit('load_messages', messages)
    console.log(`Found ${messages.length} messages for eventid`, eventid);
  

    }
    catch(err){
        console.error("didnt saved:", err.message, err);
        
    }
    
})

})

