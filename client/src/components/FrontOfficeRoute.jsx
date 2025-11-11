import { Container, Row, Col, Spinner, Alert } from 'react-bootstrap';
import { MainFrontOffice } from './PageComponents';
import NavHeader from './NavbarComponents';

function Loading(props) {
  return (
    <Spinner className='m-2' animation="border" role="status" />
  )
}

function FrontOfficeRoute(props) {
    return (
      <>
        <NavHeader user={props.user} logout={props.logout} siteName={props.siteName} refreshPages={props.refreshPages}/>
        <Container fluid>
          {props.errorMsg? <Alert variant='danger' dismissible className='my-2' onClose={props.resetErrorMsg}>
            {props.errorMsg}</Alert> : null}
          {props.initialLoading ? <Loading /> :
          <>
          <MainFrontOffice user={props.user} pagesList={props.pagesList}/>
          </>
          }
        </Container>
      </>
    );
}

export default FrontOfficeRoute;