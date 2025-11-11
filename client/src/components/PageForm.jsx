import { Col, Container, Row, Button, Form, Table, Alert, ListGroup } from 'react-bootstrap';
import React, { useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import dayjs from 'dayjs';
import NavHeader from './NavbarComponents';
import { Blocco } from './PageComponents';

const current_date = dayjs();

function FormRoute(props) {
    return (
        <>
            <NavHeader user={props.user} logout={props.logout} siteName={props.siteName}/>
            <Container fluid>
                <PageForm user={props.user} addPage={props.addPage} editPage={props.editPage} pagesListAll={props.pagesListAll} nomiFile={props.nomiFile}/>
            </Container>
        </>
    );
}



function PageForm(props) {
    const navigate = useNavigate();

    const { id_page } = useParams(); 

    const objToEdit = id_page && props.pagesListAll.find(e => e.head.id_page === parseInt(id_page));

    const [data_published, setDataPublished] = useState(objToEdit ? objToEdit.head.data_published.format('YYYY-MM-DD') : dayjs().format('YYYY-MM-DD'));  //string: dayjs object is created only on submit
    const [title, setTitle] = useState(objToEdit ? objToEdit.head.title : '');
    
    const [authorName, setAuthorName] = useState(objToEdit && props.user.admin==1 ? objToEdit.head.author : '');
    const [contenuti, setContenuti] = useState(objToEdit ? objToEdit.blocchi : []);

    const [errorMsg, setErrorMsg] = useState('');

    const handleAuthor = (item) => {
        setAuthorName(item);
    };

    function Contenitore(){

        const [headerText, setHeaderText] = useState('');
        const [paragrafoText, setParagrafoText] = useState('');

        const aggiungiContenuto = (type, valore) => {
            let nuovoContenuto = {};
    
            switch (type) {
                case 'header':
                    nuovoContenuto = {type: 'h', description: valore};
                    break;
                case 'paragrafo':
                    nuovoContenuto = {type: 'p', description: valore};
                    break;
                case 'immagine':
                    nuovoContenuto = {type: 'i', description: valore};
                    break;
                default:
                    return;
            }
    
            setContenuti([...contenuti, nuovoContenuto]);
        };
    
        const rimuoviContenuto = (index) => {
            const nuoviContenuti = [...contenuti];
            nuoviContenuti.splice(index, 1);
            setContenuti(nuoviContenuti);
        };
    
        const spostaContenutoSu = (index) => {
            if (index > 0){
                const nuoviContenuti = [...contenuti];
                const temp = nuoviContenuti[index];
                nuoviContenuti[index] = nuoviContenuti[index -1];
                nuoviContenuti[index -1] = temp;
                setContenuti(nuoviContenuti);
            }
    
        };
    
        const spostaContenutoGiu = (index) => {
            if (index < contenuti.length -1){
                const nuoviContenuti = [...contenuti];
                const temp = nuoviContenuti[index];
                nuoviContenuti[index] = nuoviContenuti[index +1];
                nuoviContenuti[index +1] = temp;
                setContenuti(nuoviContenuti);
            }
        };

        const handleHeaderTextChange = (event) => {
            setHeaderText(event.target.value);
        };

        const handleAggiungiHeader = () => {
            if (headerText !== '') {
              aggiungiContenuto('header', headerText);
              setHeaderText('');
            }
        };

        const handleParafragoTextChange = (event) => {
            setParagrafoText(event.target.value);
        }

        const handleAggiungiParagrafo = () => {
            if (paragrafoText !== '') {
                aggiungiContenuto('paragrafo', paragrafoText);
                setParagrafoText('');
            }
        }
        
        const handleAggiungiImmagine= (image) => {
            aggiungiContenuto('immagine', image);
        }

        return (
            <>
              <h2>Blocco Contenuti</h2>
              <Row className={'Contenuti'}>
                <Col>
                    {contenuti.map((b, i) => (
                    <React.Fragment key={i}>
                        <Blocco b={b} />
                        <Button className='mx-2' variant='danger' onClick={() => rimuoviContenuto(i)}>Rimuovi</Button>
                        <Button className='mx-2' variant='secondary' onClick={() => spostaContenutoSu(i)}>UP</Button>
                        <Button className='mx-2' variant='secondary' onClick={() => spostaContenutoGiu(i)}>DOWN</Button>
                    </React.Fragment>
                    ))}
                </Col>
              </Row>

        
                <div>
                    <h3>Header</h3>
                    <Form.Group className='mb-3'>
                        <Form.Label>Inserisci</Form.Label>
                        <Form.Control
                            type='text'
                            value={headerText}
                            onChange={handleHeaderTextChange}
                        />
                    </Form.Group>
                    <Button className='mx-2' variant='success' onClick={handleAggiungiHeader}>Aggiungi</Button>
                </div>
        
                <div>
                    <h3>Paragrafo</h3>
                    <Form.Group className='mb-3'>
                        <Form.Label>Inserisci</Form.Label>
                        <Form.Control
                            type='text'
                            value={paragrafoText}
                            onChange={handleParafragoTextChange}
                        />
                    </Form.Group>
                    <Button className='mx-2' variant='success' onClick={handleAggiungiParagrafo}>Aggiungi</Button>
                </div>
        
              <div>
                <h3>Immagine</h3>
                <Row className={'Contenuti'}>
                    <Col>
                        {props.nomiFile.map((b, i) => (
                        <React.Fragment key={i}>
                            <Blocco b={b} />
                            <Button className='mx-2' variant='success' onClick={() => {handleAggiungiImmagine(b.description)}}>Aggiungi</Button>
                        </React.Fragment>
                        ))}
                    </Col>
                </Row>
              </div>
            </>
          );
    }

    function handleSubmit(event) {
        event.preventDefault();
        //data_creation la setto alla data corrente soltanto se sto creando la pagina
        const data_creation = objToEdit ? objToEdit.head.data_creation : current_date;
        // Form validation
        if (title === ''){
            setErrorMsg('Inserire un titolo per la pagina');
        }else if (!contenuti.some(b => b.type === 'h') || (!contenuti.some(b=> b.type==='p') && !contenuti.some(b=> b.type==='i'))){
            setErrorMsg('Bisogna Inserire almeno un HEADER e almeno uno dei seguenti blochhi (paragrafo/immagine) per creare la pagina');
        }else if (dayjs(data_published).startOf('day').isBefore(dayjs(data_creation).startOf('day'))){
            setErrorMsg('La data di pubblicazione non può essere antecedente alla data di creazione della pagina!');
        }
        else {
            const e = {
                title: title,
                //respondent: respondent,
                data_creation: dayjs(data_creation),
                data_published: dayjs(data_published)
            }
            //qui comporre l'oggetto pagina da inviare poi all'API !!!!!!!!!!!
            const this_page = {
                head: {},
                blocchi: [],
                author: objToEdit && props.user.admin==1 ? authorName : ''
            }
            this_page.head = e;
            this_page.blocchi = [...contenuti];


            if (objToEdit) {  // decide if this is an edit or an add
                // e.id = objToEdit.id;
                props.editPage(this_page, objToEdit.head.id_page);
            } else {
                props.addPage(this_page);
            }
            navigate('/');
        }
    }

    return (
        <>
          {errorMsg ? (
            <Alert variant='danger' onClose={() => setErrorMsg('')} dismissible>
              {errorMsg}
            </Alert>
          ) : null}
          <Form onSubmit={handleSubmit}>
            <Form.Group className='mb-3'>
              <Form.Label>Data pubblicazione</Form.Label>
              <Form.Control
                type='date'
                name='date'
                value={data_published}
                onChange={(ev) => setDataPublished(ev.target.value)}
              />
            </Form.Group>
      
            <Form.Group className='mb-3'>
              <Form.Label>Title</Form.Label>
              <Form.Control
                type='text'
                name='text'
                value={title}
                onChange={(ev) => setTitle(ev.target.value)}
              />
            </Form.Group>
            {props.user.admin === 1 && objToEdit ? (
              <>
                {/*<Form.Group className='mb-3'>
                      <Form.Label>Autore</Form.Label>
                      <Form.Control type="text" name="text" value={authorName} onChange={handleAuthor} />
                  </Form.Group></> : null}*/}
                {/* PROVIAMO LA LIST BOX*/}
                <>
                  <Container fluid>
                    <h3>Seleziona autore</h3>
                    <ListGroup>
                      <ListGroup.Item
                        active={authorName === 'Frodo'}
                        onClick={() => handleAuthor('Frodo')}
                      >
                        Frodo
                      </ListGroup.Item>
                      <ListGroup.Item
                        active={authorName === 'Gollum'}
                        onClick={() => handleAuthor('Gollum')}
                      >
                        Gollum
                      </ListGroup.Item>
                      <ListGroup.Item
                        active={authorName === 'Aragorn'}
                        onClick={() => handleAuthor('Aragorn')}
                      >
                        Aragorn
                      </ListGroup.Item>
                      <ListGroup.Item
                        active={authorName === 'Sauron'}
                        onClick={() => handleAuthor('Sauron')}
                      >
                        Sauron
                      </ListGroup.Item>
                    </ListGroup>
                  </Container>
                </>
              </>
            ) : null}
            
            <Container fluid>
              <Contenitore />
            </Container>
      
            <Button type='submit' variant='primary'>
              {objToEdit ? 'Save' : 'Add'}
            </Button>
            {/* alternative
                  <Button className='mx-2' variant='danger' onClick={()=>navigate('/')}>Cancel</Button> */}
            <Link to='/BackOffice'>
              <Button className='mx-2' variant='danger'>
                Cancel
              </Button>
            </Link>
          </Form>
        </>
      );
}      

export { PageForm, FormRoute };



