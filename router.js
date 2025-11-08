const express = require('express')
const { registercontroller, logincontroller, admindetailscontroller, getusercontroller, updateusercontroller, newpasswordcontroller, getalluserscontroller, googlelogincontroller, updateuseronlycontroller, updateuserpasswordcontroller, getallusersnumbercontroller, getcreatedatcontroller } = require('./controllers/usercontroller')
const { addeventcontroller, getalleventscontroller, getspecificeventcontroller, admingetalleventscontroller, getspecificeventadmincontroller, gethomebookscontroller, getusereventstatuscontroller, approvecontroller, deleteeventcontroller, rejecteventcontroller, joineventcontroller, joinedeventscontroller, leaveeventcontroller, geteventsnumbercontroller, getpendingcontroller, geteventcategorycontroller, basedondistrictcontroller } = require('./controllers/eventcontroller')
const jwtmiddleware = require('./middleware/jwtmiddleware')
const multerconfig = require('./middleware/multermiddleware')
const adminjwtmiddleware = require('./middleware/adminjwtmiddleware')













const routes = new express.Router()


routes.post('/register',registercontroller)

//login

routes.post('/login',logincontroller)

//googlloginpath

routes.post('/googleloginpath',googlelogincontroller)


//updateuseronly

routes.post('/updateuseronlypath',jwtmiddleware,multerconfig.single('profile'),updateuseronlycontroller)


// updatepassworduser


routes.put('/updateuserpasswordpath',jwtmiddleware,updateuserpasswordcontroller)

//addevent  

routes.post('/addevent',jwtmiddleware,multerconfig.single('eventimage'),addeventcontroller)

//getallevents

routes.get('/getallevents',jwtmiddleware,getalleventscontroller)

//getspecificevent

routes.get('/getspecificevent/:id',jwtmiddleware,getspecificeventcontroller)


// 
// gethmebooks
routes.get('/gethomebookspath',gethomebookscontroller)

//getuser

routes.get('/getuserpath',jwtmiddleware,getusercontroller)

// getuserventstatus//

routes.get('/getusereventstatuspath',jwtmiddleware,getusereventstatuscontroller)



//approve controller
routes.put('/adminapprove/:id',jwtmiddleware,approvecontroller)

// updateuser

routes.put('/updateuserpath',jwtmiddleware,multerconfig.single("profile"),updateusercontroller)


// deleteventbyuser

routes.delete('/deleteeventpath/:id',jwtmiddleware,deleteeventcontroller)

// ---------------------------------------------------

//joineevnt


routes.put('/joineventpath/:id',jwtmiddleware,joineventcontroller)



// --------------------------------------------------------



routes.get('/joinedpath',jwtmiddleware,joinedeventscontroller)






// ----------------------------------------------------



// leave event


routes.put('/leavepath/:id',jwtmiddleware,leaveeventcontroller)






























// --------------------------------------admin-----------------------------------





//admingetallevents

routes.get('/admingetevents',adminjwtmiddleware,admingetalleventscontroller)

// getspecificeventadmin

routes.get('/getspecificeventadminpath/:id',jwtmiddleware,getspecificeventadmincontroller)

// adminapprove

routes.put('/adminapprove/:id',jwtmiddleware,approvecontroller)

// rejectevent

routes.put('/rejecteventpath/:id',adminjwtmiddleware,rejecteventcontroller)

// adminpassword

routes.put('/newpasswordpath',adminjwtmiddleware,newpasswordcontroller)


// 
routes.get('/getalluserspath',adminjwtmiddleware,getalluserscontroller)


//evnts length


routes.get('/eventsnumber',adminjwtmiddleware,geteventsnumbercontroller)

// /userslength

routes.get('/usersnumber',adminjwtmiddleware,getallusersnumbercontroller)

// getpendingevents

routes.get('/pendingpath',adminjwtmiddleware,getpendingcontroller)

//regsteredusercountlast3 0 days

routes.get('/last30days',adminjwtmiddleware,getcreatedatcontroller)

// category

routes.get('/categorypath',adminjwtmiddleware,geteventcategorycontroller)

//district

routes.get('/district',adminjwtmiddleware,basedondistrictcontroller)




module.exports = routes