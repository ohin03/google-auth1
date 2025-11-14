const app = require('./app')
require('dotenv').config();

const port = process.env.PORT || 4222;

app.listen(port, ()=> {
    console.log(`server running on http://localhost:${port}`);
});