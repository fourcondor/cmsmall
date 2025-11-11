import 'bootstrap-icons/font/bootstrap-icons.css';
import { Col, Container, Row, Button, Form, Table, Alert } from 'react-bootstrap';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import dayjs from 'dayjs';

function Blocco(props) {
    const { b } = props;
    const imgURL = `http://localhost:3001/${b.description}`;

    return (
        <Col>
            {b.type === "h" && <h1>header: {b.description}</h1>}
            {b.type === "p" && <p> paragrafo: {b.description}</p>}
            {b.type === "i" && <img src={imgURL} alt="descrizione immagine" style={{width: '200px', height: '200px'}}/>}
        </Col>
    );
}


function Page(props) {
  const navigate = useNavigate();

  const { e } = props;

  let statusClass = null;

  switch(e.status) {
    case 'added':
      statusClass = 'table-success';
      break;
    case 'deleted':
      statusClass = 'table-danger';
      break;
    case 'updated':
      statusClass = 'table-warning';
      break;
    default:
      break;
  }

  const formattedPublishedDate = dayjs(e.head.data_published).format("YYYY-MM-DD");
  const formattedCreationDate = dayjs(e.head.data_creation).format("YYYY-MM-DD");
  


  return (
    <tr className={statusClass}>
      <td>{formattedCreationDate}</td>
      <td>{formattedPublishedDate}</td>
      <td>{e.head.title}</td>
      <td>{e.head.author}</td>
      <td>{e.blocchi.map((b) => 
            <Blocco b={b} userId={props.user && props.user.id} key={b.id_block}/>)}</td>
      <td>{props.show ? <>
            <Button variant='secondary' className='mx-2' disabled={(e.head.authorId !== props.userId) && (props.admin!=1)} 
              onClick={()=>{navigate(`/BackOffice/edit/${e.head.id_page}`)}}><i className='bi bi-pencil-square' /></Button>
            <Button variant="danger" onClick={props.deletePage} disabled={(e.head.authorId !== props.userId) && (props.admin!=1)}>
              <i className='bi bi-trash' /></Button>
          </>: null}
       </td>
    </tr>
  );
}

function MainFrontOffice(props) {
  
  const navigate = useNavigate();

  //const [objToEdit, setObjToEdit] = useState(undefined);  // state to keep the info about the object to edit

  const [sortOrder, setSortOrder] = useState('none');  // local state for visualization only, does not need to change the list in App

  const sortedPages = [...props.pagesList];  // make a shallow copy
  // sort order is recomputed at each re-render: do NOT make a state with the sorted list!
  sortedPages.sort((a,b) => dayjs(a.head.data_published).isBefore(dayjs(b.head.data_published)) ? -1 : 1);

  return (
    <>
      <Row>
        <Col>
          <p className='fw-bold'>Pages ({props.pagesList.length}): FrontOffice</p>
          <h3 className='fw-bold'>{props.user && props.user.admin==1 ? 'Admin' : null}</h3>
        </Col>
      </Row>
      <Row>
        <Col>
          <Table hover>
            {/* <Table striped bordered hover> */}
            <thead>
              <tr>
                <th>Creata il</th>
                <th>Pubblicata il</th>
                <th>Titolo</th>
                <th>Autore</th>
                <th>Contenuti</th>
              </tr>
            </thead>
            <tbody>
              {sortedPages.map((e) =>
                <Page e={e} userId={props.user && props.user.id} show={false} key={e.head.id_page}/>)
              }
            </tbody>
          </Table>
        </Col>
      </Row>
    </>
  )
}

function MainBackOffice(props) {
  
  const navigate = useNavigate();

  const [objToEdit, setObjToEdit] = useState(undefined);  // state to keep the info about the object to edit
  const [text, setText] = useState(''); //state for siteName FORM

  const handleChange = (event) => {
    setText(event.target.value);
  };

  function handleSubmit(event) {
    event.preventDefault();

    props.editSiteName({id: props.siteName.id, name: text});
    setText('');
  }

  return (
    <>
      <Row>
        <Col>
          <p className='fw-bold'>Pages ({props.pagesListAll.length}): BackOffice</p>
          <h3 className='fw-bold'>{props.user && props.user.admin==1 ? 'Admin' : null}</h3>
          {props.user.admin === 1 && (
            <>
              <h3>Cambia il nome del sito</h3>
              <Form onSubmit={handleSubmit}>
                <Form.Group className='mb-3'>
                  <Form.Label>Inserisci</Form.Label>
                  <Form.Control
                    type='text'
                    value={text}
                    onChange={handleChange}
                  />
                </Form.Group>
                <Button type='submit' variant='primary'>
                  Save
                </Button>
              </Form>
            </>
          )}
        </Col>
      </Row>
      <Row>
        <Col>
          <Table hover>
            {/* <Table striped bordered hover> */}
            <thead>
              <tr>
                <th>Creata il</th>
                <th>Pubblicata il</th>
                <th>Titolo</th>
                <th>Autore</th>
                <th>Contenuti</th>
                <th>Azioni</th>
              </tr>
            </thead>
            <tbody>
              {props.pagesListAll.map((e) =>
                <Page e={e} userId={props.user && props.user.id} admin={props.user && props.user.admin} key={e.head.id_page} show={true}
                  deletePage={() => props.deletePage(e.head.id_page)}
                  editPage={() => {setObjToEdit(e); setShowForm(true); }}/>)
              }
            </tbody>
          </Table>
        </Col>
      </Row>
      <Row>
        <Col>          
          <Button variant='success' onClick={()=>navigate('/BackOffice/add')} disabled={props.user?.id? false : true}>Add page</Button>

        </Col>
      </Row>
    </>
  )
}

export { MainFrontOffice, Page, Blocco, MainBackOffice };