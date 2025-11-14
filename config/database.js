const mongoose = require("mongoose");
require('dotenv').config();
const db_url = process.env.MONGOURL;

mongoose.connect(db_url).then(()=> {
    console.log("Database connected")
}).catch((err) => {
    console.log(err)
});