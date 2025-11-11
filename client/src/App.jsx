import 'bootstrap/dist/css/bootstrap.min.css';
import { Col, Container, Row, Button, Form, Table } from 'react-bootstrap';
import { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Link, Navigate } from 'react-router-dom';
import dayjs from 'dayjs';
import FrontOfficeRoute from './components/FrontOfficeRoute';
import BackOfficeRoute from './components/BackOfficeRoute';
import { FormRoute } from './components/PageForm';
import { LoginForm } from './components/AuthComponents';
import API from './API';

const current_date = dayjs();

function DefaultRoute() {
  return(
    <Container className='App'>
      <h1>No data here...</h1>
      <h2>This is not the route you are looking for!</h2>
      <Link to='/'>Please go back to main page</Link>
    </Container>
  );
}

function App() {
  const [pagesList, setPagesList] = useState([]);
  const [pagesListAll, setPagesListAll] = useState([]);
  const [refreshBackOffice, setRefreshBackOffice] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);
  const [dirty, setDirty] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [user, setUser] = useState(undefined);
  const [loggedIn, setLoggedIn] = useState(false);
  const [nomiFile, setNomiFile] = useState([]);
  const [siteName, setSiteName] = useState({});

  function handleError(err) {
    let errMsg = 'Unkwnown error';
    if (err.errors) {
      if (err.errors[0])
        if (err.errors[0].msg)
          errMsg = err.errors[0].msg;
    } else if (err.error) {
      errMsg = err.error;
    }

    setErrorMsg(errMsg);
    setTimeout(()=>setDirty(true), 2000);  // Fetch correct version from server, after a while
  }

  //USE EFFECT QUI
  useEffect(()=> {
    const checkAuth = async() => {
      try {
        // here you have the user info, if already logged in
        const user = await API.getUserInfo();
        setLoggedIn(true);
        setUser(user);
        setRefreshBackOffice(true);
      } catch(err) {
        // NO need to do anything: user is simply not yet authenticated
        //handleError(err);
      }
    };
    checkAuth();
  }, []);

  useEffect( () => {
    if (dirty) {
      API.getPagesFrontOffice()
        .then((pagesList) => {
          setPagesList(pagesList);
          setDirty(false);
          setInitialLoading(false);
        })
        .catch((err) => handleError(err));
      API.getSiteName()
        .then((siteName) => {
          setSiteName(siteName);
        })
    }
    if (refreshBackOffice){
      API.getPagesBackOffice()
        .then((pagesListAll) => {
          setPagesListAll(pagesListAll);
          setRefreshBackOffice(false);
        })
        .catch((err) => handleError(err));
      API.getImages()
      .then((nomiFileTMP) => {
        const nomiFile = nomiFileTMP.map((e) => ({
          type: 'i',
          description: e
        }));
        setNomiFile(nomiFile);
      })
      .catch((err) => handleError(err));
      
    }
  }, [dirty, refreshBackOffice]);

  const addPage = (e) => {
    // 'e' è solo UNA PAGINA cioè un solo oggetto del tipo { head: {}, blocchi: [{}] }
    setPagesListAll((oldList) => {
      // Create a new temporary id, waiting for a truly unique id that can only be supplied by the server
      // This temporary id will be replaced when the server will provide its id.

      // NB: Math.max: do not forget ... (spread), max does not take an array as parameter
      const newTempId = Math.max(...oldList.map((e) => e.head.id_page)) + 1;
      e.head.id_page = newTempId;
      e.status = 'added';
      return [...oldList, e];
    }
    );
    API.addPage(e)
      .then(() => {
        setDirty(true)
        setRefreshBackOffice(true)
      })
      .catch((err) => handleError(err));
  }

  const editPage = (e, id_page) => {
    //'e' è la this_page con dentro come campo author che può essere una stringa vuota ''
    setPagesListAll((oldList) => {
      // Create a new temporary id, waiting for a truly unique id that can only be supplied by the server
      // This temporary id will be replaced when the server will provide its id.

      // NB: Math.max: do not forget ... (spread), max does not take an array as parameter
      const newTempId = Math.max(...oldList.map((e) => e.head.id_page)) + 1;
      e.head.id_page = newTempId;
      e.status = 'added';
      return [...oldList, e];
    }
    );
    API.editPage(e, id_page)
      .then(() => setDirty(true))
      .then(() => setRefreshBackOffice(true))
      .catch((err) => handleError(err));
  }

  const editSiteName = (site_name) => {
    API.setSiteName(site_name)
      .then(() => setDirty(true))
      .then(() => setRefreshBackOffice(true))
      .catch((err) => handleError(err));
  }

  const deletePage = (id) => {
    setPagesList((oldList) => oldList.map(
      e => e.head.id_page !== id ? e : Object.assign({}, e, {status: 'deleted'})
    ));
    setPagesListAll((oldList) => oldList.map(
      e => e.head.id_page !== id ? e : Object.assign({}, e, {status: 'deleted'})
    ));
    
    API.deletePage(id)
      .then(() => setDirty(true))
      .then(() => setRefreshBackOffice(true))
      .catch((err) => handleError(err));
  }

  const doLogOut = async () => {
    await API.logOut();
    setLoggedIn(false);
    setUser(undefined);
    /* set state to empty if appropriate */
  }
  

  const loginSuccessful = (user) => {
    setUser(user);
    setLoggedIn(true);
    setDirty(true);  // load latest version of data FrontOffice
    setRefreshBackOffice(true);
  }

  const refreshPages = () => {
    setDirty(true);
    setRefreshBackOffice(true);
  }

  return (
    <BrowserRouter>
      <Routes>
        <Route path='/' element={ <FrontOfficeRoute user={user} logout={doLogOut} refreshPages={refreshPages} siteName={siteName}
          errorMsg={errorMsg} resetErrorMsg={()=>setErrorMsg('')}
          initialLoading={initialLoading} pagesList={pagesList} /> } />
        <Route path='/BackOffice' element={loggedIn? <BackOfficeRoute user={user} logout={doLogOut} refreshPages={refreshPages} siteName={siteName} editSiteName={editSiteName}
          errorMsg={errorMsg} resetErrorMsg={()=>setErrorMsg('')}
          initialLoading={initialLoading} deletePage={deletePage} editPage={editPage} pagesListAll={pagesListAll} />: <Navigate replace to='/' />} />
        <Route path='/BackOffice/add' element={loggedIn? <FormRoute user={user} logout={doLogOut} siteName={siteName}
          addPage={addPage} pagesListAll={pagesListAll} nomiFile={nomiFile}/>: <Navigate replace to='/' /> } />
        <Route path='/BackOffice/edit/:id_page' element={loggedIn? <FormRoute user={user} logout={doLogOut} siteName={siteName}
          addPage={addPage} editPage={editPage} pagesListAll={pagesListAll} nomiFile={nomiFile}/>: <Navigate replace to='/'/> } />
        <Route path='/login' element={loggedIn? <Navigate replace to='/' />:  <LoginForm loginSuccessful={loginSuccessful} />} />
        <Route path='/*' element={<DefaultRoute />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
