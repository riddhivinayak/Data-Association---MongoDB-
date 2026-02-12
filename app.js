const express = require('express');
const app = express();
const usermodel = require('./models/user');
const postmodel = require('./models/post');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const cookieParser = require('cookie-parser');

app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(cookieParser());

app.set('view engine', 'ejs');
app.set('views', __dirname + '/views');

const SECRET = "Secret_key"; 

// ================= HOME =================
app.get('/', (req, res) => {
  res.render('index');
});

// ================= REGISTER PAGE =================
app.get('/register', (req, res) => {
  res.render('login');
});

// ================= REGISTER LOGIC =================
app.post('/register', async (req, res) => {
  try {
    const { name, email, username, password, age } = req.body;

    const existingUser = await usermodel.findOne({ email });
    if (existingUser) {
      return res.status(400).send("User already exists");
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = await usermodel.create({
      name,
      email,
      username,
      password: hashedPassword,
      age
    });

    const token = jwt.sign(
      { userid: newUser._id, email: newUser.email },
      SECRET,
      { expiresIn: "1d" }
    );

    res.cookie("token", token, { httpOnly: true });

    res.redirect('/profile');

  } catch (err) {
    console.log(err);
    res.status(500).send("Server error");
  }
});

// ================= LOGIN PAGE =================
app.get('/login', (req, res) => {
  res.render('login');
});

// ================= LOGIN LOGIC =================
app.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await usermodel.findOne({ email });
    if (!user) {
      return res.status(400).send("Invalid email or password");
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).send("Invalid email or password");
    }

    const token = jwt.sign(
      { userid: user._id, email: user.email },
      SECRET,
      { expiresIn: "1d" }
    );

    res.cookie("token", token, { httpOnly: true });

    res.redirect('/profile');

  } catch (err) {
    console.log(err);
    res.status(500).send("Server error");
  }
});

// ================= PROFILE (PROTECTED) =================
app.get('/profile', authenticateToken, async (req, res) => {
  try {
    let user = await usermodel
      .findOne({ email: req.user.email })
      .populate('posts');   // ✅ populate BEFORE render

    res.render('profile', { user });
  } catch (err) {
    console.log(err);
    res.status(500).send("Server error");
  }
});


app.post('/createpost', authenticateToken, async (req, res) => {
  const user = await usermodel.findOne({ email: req.user.email });

  const post = await postmodel.create({
    content: req.body.content,
    user: user._id
  });

  user.posts.push(post._id);
  await user.save();

  res.redirect('/profile');
});

// ================= LIKE A POST (PROTECTED) =================

app.get('/like/:id', authenticateToken, async (req, res) => {

  const user = await usermodel.findOne({ email: req.user.email });

  const post = await postmodel.findById(req.params.id);

  if (!post.likes.includes(user._id)) {
    post.likes.push(user._id);
    await post.save();
  }

  res.redirect('/profile');
});



// ================= LOGOUT =================
app.get('/logout', (req, res) => {
  res.clearCookie('token');
  res.redirect('/login');
});


// ================= AUTH MIDDLEWARE =================
function authenticateToken(req, res, next) {
  const token = req.cookies.token;

  if (!token) {
    return res.send('please login to access this page');
  }

  try {
    const decoded = jwt.verify(token, SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    return res.redirect('/login');
  }
}

app.listen(3000, () => {
  console.log("Server running on port 3000");
});
