'use strict';
const dayjs = require('dayjs');
const express = require('express');
const morgan = require('morgan'); // logging middleware
const {check, validationResult} = require('express-validator'); // validation middleware
const dao = require('./dao'); // module for accessing the DB
const passport = require('passport'); // auth middleware
const LocalStrategy = require('passport-local').Strategy; // username and password for login
const session = require('express-session'); // enable sessions
const userDao = require('./user-dao'); // module for accessing the user info in the DB
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const current_date = dayjs();

/*** Set up Passport ***/
// set up the "username and password" login strategy
// by setting a function to verify username and password
passport.use(new LocalStrategy(
  function(username, password, done) {
    userDao.getUser(username, password).then((user) => {
      if (!user)
        return done(null, false, { message: 'Incorrect username and/or password.' });
        
      return done(null, user);
    })
  }
));

// serialize and de-serialize the user (user object <-> session)
// we serialize the user id and we store it in the session: the session is very small in this way
passport.serializeUser((user, done) => {
  done(null, user.id);
});

// starting from the data in the session, we extract the current (logged-in) user
passport.deserializeUser((id, done) => {
  userDao.getUserById(id)
    .then(user => {
      done(null, user); // this will be available in req.user
    }).catch(err => {
      done(err, null);
    });
});

// init express
const app = new express();
const port = 3001;

// set-up the middlewares
app.use(morgan('dev'));
app.use(express.json());
const corsOptions = {
  origin: 'http://localhost:5173',
  credentials: true,
};
app.use(cors(corsOptions)); // NB: Usare solo per sviluppo e per l'esame! Altrimenti indicare dominio e porta corretti

const answerDelay = 10;

// custom middleware: check if a given request is coming from an authenticated user
const isLoggedIn = (req, res, next) => {
  if(req.isAuthenticated())
    return next();
  
  return res.status(401).json({ error: 'Not authenticated'});
}

// set up the session
app.use(session({
  // by default, Passport uses a MemoryStore to keep track of the sessions
  secret: 'wge8d239bwd93rkskb',   //personalize this random string, should be a secret value
  resave: false,
  saveUninitialized: false 
}));

// then, init passport
app.use(passport.initialize());
app.use(passport.session());

const isPageWrong = (contenuti) => {
  if (!contenuti.some(b => b.type === 'h') || (!contenuti.some(b=> b.type==='p') && !contenuti.some(b=> b.type==='i'))){
    return true;
  }
  return false;
}

/*** APIs ***/
//GET /api/siteName
app.get('/api/siteName', async (req, res) => {
  try{
    const siteName = await dao.getSiteName();
    if (siteName.error)
      res.status(404).json(siteName); // nameSite not Found
    else {
      setTimeout(()=>res.json(siteName), answerDelay); 
    }
  }catch(err){
    res.status(500).end();
  }
});

//PUT /api/siteName/<id>
app.put('/api/siteName/:id', isLoggedIn, [
  check('id').isInt()
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(422).json({errors: errors.array()});
  }

  // you can also check here if the id passed in the URL matches with the id in req.body,
  // and decide which one must prevail, or return an error

  try {
    const numRowChanges = await dao.updateSiteName(req.body.id, req.body.name, req.user.id);  // It is WRONG to use something different from req.user.id, do not send it from client!
    // NB: the query in the DB will check if the user is allowed to change the site name (admin)
    setTimeout(()=>res.json(numRowChanges), answerDelay);
    //res.status(200).end();
  } catch(err) {
    res.status(503).json({error: `Database error during the update of the site Name ${req.params.id}.`});
  }

});


// GET /api/pagesFrontOffice
app.get('/api/pagesFrontOffice', async (req, res) => {
  const result = [];
  try {
    const resultPages = await dao.listPagesFront();
    if (resultPages.error)
      res.status(404).json(resultPages);   // Pages not Founds
    else {
      for (let page of resultPages){
        const resultBlocks = await dao.listBlocksByPage(page.id_page);
        result.push({head : page, blocchi : resultBlocks})
      }
      if (result.error)
        res.status(404).json(result);
      else
        setTimeout(()=>res.json(result), answerDelay); 
    }
  } catch(err) {
    res.status(500).end();
  }
});

// GET /api/pagesBackOffice
app.get('/api/pagesBackOffice', isLoggedIn, async (req, res) => {
  const result = [];
  try {
    const resultPages = await dao.listPagesBack();
    if (resultPages.error)
      res.status(404).json(resultPages);   // Pages not Founds
    else {
      for (let page of resultPages){
        const resultBlocks = await dao.listBlocksByPage(page.id_page);
        result.push({head : page, blocchi : resultBlocks})
      }
      if (result.error)
        res.status(404).json(result);
      else
        setTimeout(()=>res.json(result), answerDelay);
    }
  } catch(err) {
    res.status(500).end();
  }
});

// POST /api/pages
app.post('/api/pages', isLoggedIn, [
  check('head.data_published').isDate({format: 'YYYY-MM-DD', strictMode: true}),
  check('head.data_creation').isDate({format: 'YYYY-MM-DD', strictMode: true})
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty() || isPageWrong(req.body.blocchi) ) {
    return res.status(422).json({errors: errors.array()});
  }
  try{
    const page = {
      title: req.body.head.title,
      authorId: req.user.id,
      data_published: dayjs(req.body.head.data_published).startOf('day').isBefore(dayjs(current_date).startOf('day')) ? 'Invalid Date' : req.body.head.data_published, //gestione DRAFT
      data_creation: current_date.format('YYYY-MM-DD')
    };
    const pageId = await dao.createPage(page);
    for (const blocco of req.body.blocchi){
      const bloccoTMP = {
        type: blocco.type,
        description: blocco.description,
        pageId: pageId
      };
      const bloccoId = await dao.createBlock(bloccoTMP);
    }
    setTimeout(()=>res.status(201).json(pageId), answerDelay);
  } catch (err) {
    res.status(503).json({ error: `Database error during the creation of Page ${page.title}.` });
  }
});

// POST /api/pages/edit/<id>
app.post('/api/pages/edit/:id', isLoggedIn, [
  check('head.data_published').isDate({format: 'YYYY-MM-DD', strictMode: true}),
  check('head.data_creation').isDate({format: 'YYYY-MM-DD', strictMode: true})
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty() || isPageWrong(req.body.blocchi) ) {
    return res.status(422).json({errors: errors.array()});
  }
  //CANCELLAZIONE PAGINA
  try {
    const numRowChangesPages = await dao.deletePage(req.params.id, req.user.id); // It is WRONG to use something different from req.user.id
    const numRowChangesBlocks = await dao.deleteBlocks(req.params.id); //Double check is not needed
    if (numRowChangesPages == 0) {
      throw new Error('la pagina è stata già modificata');
    }
    //CREAZIONE DELLA PAGINA
    const authorIdTMP = {id : req.user.id};
    if (req.user.admin == 1){
      const authorTMP = await userDao.getUserByName(req.body.author);
      if (!(authorTMP.error === 'User not found.')){
        authorIdTMP.id = authorTMP.id;
      }
    }
    const page = {
      title: req.body.head.title,
      authorId: authorIdTMP.id,
      data_published: dayjs(req.body.head.data_published).startOf('day').isBefore(dayjs(req.body.head.data_creation).startOf('day')) ? 'Invalid Date' : req.body.head.data_published, //gestione DRAFT
      data_creation: req.body.head.data_creation
    };
    const pageId = await dao.createPage(page);
    for (const blocco of req.body.blocchi){
      const bloccoTMP = {
        type: blocco.type,
        description: blocco.description,
        pageId: pageId
      };
      const bloccoId = await dao.createBlock(bloccoTMP);
    }
    setTimeout(()=>res.status(201).json(pageId), answerDelay);
  } catch (err) {
    res.status(503).json({ error: `Database error during the editing of the Page oppure la pagina è stata cancellata.` });
  }
});

// DELETE /api/pages/<id>
app.delete('/api/pages/:id', isLoggedIn, async (req, res) => {
  try {
    const numRowChangesPages = await dao.deletePage(req.params.id, req.user.id); // It is WRONG to use something different from req.user.id
    const numRowChangesBlocks = await dao.deleteBlocks(req.params.id); //Double check is not needed
    // number of changed rows is sent to client as an indicator of success
    setTimeout(()=>res.json({numRowChangesPages, numRowChangesBlocks}), answerDelay);
  } catch(err) {
    res.status(503).json({ error: `Database error during the deletion of page ${req.params.id}.`});
  }
});

/*** Users APIs ***/

// POST /sessions 
// login
app.post('/api/sessions', function(req, res, next) {
  passport.authenticate('local', (err, user, info) => {
    if (err)
      return next(err);
      if (!user) {
        // display wrong login messages
        return res.status(401).json(info);
      }
      // success, perform the login
      req.login(user, (err) => {
        if (err)
          return next(err);
        
        // req.user contains the authenticated user, we send all the user info back
        // this is coming from userDao.getUser()
        return res.json(req.user);
      });
  })(req, res, next);
});



// DELETE /sessions/current 
// logout
app.delete('/api/sessions/current', (req, res) => {
  req.logout( ()=> { res.end(); } );
});

// GET /sessions/current
// check whether the user is logged in or not
app.get('/api/sessions/current', (req, res) => {  if(req.isAuthenticated()) {
    res.status(200).json(req.user);}
  else
    res.status(401).json({error: 'Unauthenticated user!'});
});

app.use(express.static('static'));

// GET /api/images
app.get('/api/images', isLoggedIn, async (req, res) => {
  const cartellaPath = path.join(__dirname, 'static');
  //si legge il contenuto della cartella static
  fs.readdir(cartellaPath, (err, files) => {
    if (err){
      console.error(err);
      res.status(500).json({error: 'Internal Server Error'});
      return;
    }

    const nomiFile = files.filter(file => fs.statSync(path.join(cartellaPath, file)).isFile());
    res.json(nomiFile);
  });

});

// activate the server
app.listen(port, () => {
  console.log(`Server listening at http://localhost:${port}`);
});
