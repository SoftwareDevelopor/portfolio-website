const express = require("express");
const mongoose = require("mongoose");
const app = express();
const cors = require("cors");
const bodyparser = require("body-parser");

app.use(bodyparser.json());

// Configure CORS to allow your Vercel frontend domain
const corsOptions = {
  origin: [ process.env.PORTFOLIO_WEBSITE_URL ],
  methods: ['GET','POST'],
  allowedHeaders: ['Content-Type', 'Authorization']
};
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cors(corsOptions));

app.get("/", (req, res) => {
  const obj={
    status:true,
    msg:"Well, Server API is conmected..!",
    _data:null
  }
  res.send(obj);
});

let dbConnection;

let conectDB=async()=>{
  if(mongoose.connection.readyState ===1){
    return;
  }
  if(!dbConnection){
    dbConnection=mongoose.connect(process.env.MONGODBURL,{
      serverSelectionTimeoutMS: 10000
    }).catch((error)=>{
      dbConnection=null
      throw error
    })
  }

  return dbConnection
}

app.use(async (req,res,next)=> {
try {
  await conectDB()
  next();
} catch (error) {
  console.error(error)
  const obj={
    status:false,
    msg:"Database Connection Failed...!"
  }
  res.send(obj)
}  
})

require("./src/router/contact-router.js")(app);

const port = process.env.PORT

if(require.main == module){
  app.listen(port,()=>{
    console.log(`Server is listened on port number ${port}`)
  })
}

module.exports = app