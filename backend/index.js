// backend/server.js
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

mongoose.connect('mongodb://localhost:27017/your-db');

const User = mongoose.model('User', {
  name: String,
  // email: String,
  // phone: String,
});

app.get('/check' , async(req, res) =>{
  console.log('here');
    res.send("alive");
})
app.post('/api/users', async (req, res) => {
    console.log('here');
  const user = new User(req.body);
  await user.save();
  res.send({ success: true });
});

app.listen(3000, () => console.log('Backend running on port 3000'));
