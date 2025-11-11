import { Container, Row, Col, Spinner, Alert } from 'react-bootstrap';
import { MainBackOffice } from './PageComponents';
import NavHeader from './NavbarComponents';

function Loading(props) {
  return (
    <Spinner className='m-2' animation="border" role="status" />
  )
}

function BackOfficeRoute(props) {
    return (
      <>
        <NavHeader user={props.user} logout={props.logout} refreshPages={props.refreshPages} siteName={props.siteName}/>
        <Container fluid>
          {props.errorMsg? <Alert variant='danger' dismissible className='my-2' onClose={props.resetErrorMsg}>
            {props.errorMsg}</Alert> : null} 
          {props.initialLoading ? <Loading /> :
          <>
          <MainBackOffice user={props.user} siteName={props.siteName} editSiteName={props.editSiteName} deletePage={props.deletePage} editPage={props.editPage} pagesListAll={props.pagesListAll}/>
          </>
          }
        </Container>
      </>
    );
}

export default BackOfficeRoute;