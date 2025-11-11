/**
 * All the API calls
 */

import dayjs from "dayjs";

const URL = 'http://localhost:3001/api';

async function getPagesFrontOffice() {
  // call  /api/pagesFrontOffice
  const response = await fetch(URL+'/pagesFrontOffice');
  const pages = await response.json();
  if (response.ok) {
    return pages.map((page) => ({
      head: {
        id_page: page.head.id_page,
        title: page.head.title,
        author: page.head.author,
        authorId: page.head.authorId,
        data_creation: dayjs(page.head.data_creation),
        data_published: dayjs(page.head.data_published)
      },
      blocchi: page.blocchi.map((blocco) => {
        return {
          id_block: blocco.id_block,
          type: blocco.type,
          description: blocco.description,
          pageId: blocco.pageId 
        };
      }),
    }));
  } else {
    throw pages;  // Mi aspetto che sia un oggetto JSON fornito dal server che contiene l'errore
  }
}

async function getPagesBackOffice() {
  // call  /api/pagesFrontOffice
  const response = await fetch(URL+'/pagesBackOffice', {method: 'GET', credentials: 'include',});
  const pages = await response.json();
  if (response.ok) {
    return pages.map((page) => ({
      head: {
        id_page: page.head.id_page,
        title: page.head.title,
        author: page.head.author,
        authorId: page.head.authorId,
        data_creation: dayjs(page.head.data_creation),
        data_published: dayjs(page.head.data_published)
      },
      blocchi: page.blocchi.map((blocco) => {
        return {
          id_block: blocco.id_block,
          type: blocco.type,
          description: blocco.description,
          pageId: blocco.pageId 
        };
      }),
    }));
  } else {
    throw pages;  // Mi aspetto che sia un oggetto JSON fornito dal server che contiene l'errore
  }
}

//Create Page
function addPage(page) {
  const pageToSent = {...page};
  pageToSent.head.data_creation = dayjs(pageToSent.head.data_creation).format("YYYY-MM-DD");
  pageToSent.head.data_published = dayjs(pageToSent.head.data_published).format("YYYY-MM-DD");
  if (pageToSent.head.data_published === 'Invalid Date'){
    pageToSent.head.data_published = dayjs('0000-00-00').format("YYYY-MM-DD");
  }
  // call  POST /api/pages
  return new Promise((resolve, reject) => {
    fetch(URL+`/pages`, {
      method: 'POST',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(Object.assign({}, pageToSent)),
    }).then((response) => {
      if (response.ok) {
        response.json()
          .then((id) => resolve(id))
          .catch(() => { reject({ error: "Cannot parse server response." }) }); // something else
      } else {
        // analyze the cause of error
        response.json()
          .then((message) => { reject(message); }) // error message in the response body
          .catch(() => { reject({ error: "Cannot parse server response." }) }); // something else
      }
    }).catch(() => { reject({ error: "Cannot communicate with the server." }) }); // connection errors
  });
}

//Edit Page
function editPage(page, id_page) {
  const pageToSent = {...page};
  pageToSent.head.data_creation = dayjs(pageToSent.head.data_creation).format("YYYY-MM-DD");
  pageToSent.head.data_published = dayjs(pageToSent.head.data_published).format("YYYY-MM-DD");
  if (pageToSent.head.data_published === 'Invalid Date'){
    pageToSent.head.data_published = dayjs('0000-00-00').format("YYYY-MM-DD");
  }
  // call  POST /api/pages/edit/<id>
  return new Promise((resolve, reject) => {
    fetch(URL+`/pages/edit/${id_page}`, {
      method: 'POST',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(Object.assign({}, pageToSent)),
    }).then((response) => {
      if (response.ok) {
        response.json()
          .then((id) => resolve(id))
          .catch(() => { reject({ error: "Cannot parse server response." }) }); // something else
      } else {
        // analyze the cause of error
        response.json()
          .then((message) => { reject(message); }) // error message in the response body
          .catch(() => { reject({ error: "Cannot parse server response." }) }); // something else
      }
    }).catch(() => { reject({ error: "Cannot communicate with the server." }) }); // connection errors
  });
}

function deletePage(id) {
  // call  DELETE /api/pages/<id>
  return new Promise((resolve, reject) => {
    fetch(URL+`/pages/${id}`, {
      method: 'DELETE',
      credentials: 'include',
    }).then((response) => {
      if (response.ok) {
        resolve(null);
      } else {
        // analyze the cause of error
        response.json()
          .then((message) => { reject(message); }) // error message in the response body
          .catch(() => { reject({ error: "Cannot parse server response." }) }); // something else
      }
    }).catch(() => { reject({ error: "Cannot communicate with the server." }) }); // connection errors
  });
}


async function logIn(credentials) {
  let response = await fetch(URL + '/sessions', {
    method: 'POST',
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(credentials),
  });
  if (response.ok) {
    const user = await response.json();
    return user;
  } else {
    const errDetail = await response.json();
    throw errDetail.message;
  }
}

async function logOut() {
  await fetch(URL+'/sessions/current', {
    method: 'DELETE', 
    credentials: 'include' 
  });
}

async function getUserInfo() {
  const response = await fetch(URL+'/sessions/current', {
    credentials: 'include'
  });
  const userInfo = await response.json();
  if (response.ok) {
    return userInfo;
  } else {
    throw userInfo;  // an object with the error coming from the server
  }
}

async function getImages() {
  // call  /api/images
  const response = await fetch(URL+'/images', {method: 'GET', credentials: 'include',});
  const nomiFile = await response.json();
  if (response.ok){
    return nomiFile;
  } else {
    throw nomiFile; //oggetto con errore che viene dal server
  }

}

async function getSiteName() {
  //call /api/siteName
  const response = await fetch(URL+'/siteName', {method: 'GET',});
  const siteName = await response.json();
  if (response.ok){
    return siteName;
  } else {
    throw siteName; //oggetto con errore che viene dal server
  }
}

async function setSiteName(siteName) {
  //call /api/siteName/:id
  return new Promise((resolve, reject) => {
    fetch(URL+`/siteName/${siteName.id}`, {
      method: 'PUT',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(Object.assign({}, siteName)),
    }).then((response) => {
      if (response.ok) {
        resolve(null);
      } else {
        // analyze the cause of error
        response.json()
          .then((message) => { reject(message); }) // error message in the response body
          .catch(() => { reject({ error: "Cannot parse server response." }) }); // something else
      }
    }).catch(() => { reject({ error: "Cannot communicate with the server." }) }); // connection errors
  });
}



const API = {
    getPagesFrontOffice, logIn, logOut, getUserInfo, getPagesBackOffice, addPage, getImages, deletePage, editPage, getSiteName, setSiteName
  };
  export default API;