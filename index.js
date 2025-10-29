const express = require('express');
const path = require('path');
const dotenv = require('dotenv');
const userRoutes = require('./routes/useroutes'); 
const app = express();

dotenv.config();
const port = process.env.PORT || 5000;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));


app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));


app.use(express.static(path.join(__dirname, 'public')));


app.get('/', (req, res) => res.render('login'));
app.get('/login', (req, res) => res.render('login'));
app.get('/register', (req, res) => res.render('register'));
app.get('/forgot', (req, res) => res.render('forgot'));
app.get('/home', (req, res) => res.render('home'));
app.get('/delete', (req, res) => {
  res.render('delete');
});

app.use('/api', userRoutes);


app.listen(port, () => {
  console.log(`🚀 Server running on http://localhost:${port}`);
});
