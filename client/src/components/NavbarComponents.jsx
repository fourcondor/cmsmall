import { Navbar, Container, Button } from "react-bootstrap";
import { useNavigate } from "react-router-dom";

function NavHeader(props) {
    const navigate = useNavigate();

    const name = props.user && props.user.name;

    const handleFrontOfficeClick = () => {
        if (props.refreshPages) {
            props.refreshPages();
        }
        navigate('/');
    };

    const handleBackOfficeClick = () => {
        if (props.refreshPages) {
            props.refreshPages();
        }
        navigate('/BackOffice');
    };

    return (
        <Navbar bg='dark' variant='dark'>
            <Container fluid>
                <Navbar.Brand className='fs-1'>{props.siteName.name}</Navbar.Brand>
                <Navbar.Toggle  />
                <Navbar.Collapse className="justify-content-end">
                    {name ? (
                        <>
                            <Navbar.Text className='fs-5'>
                                {"Signed in as: " + name}
                            </Navbar.Text>
                            <Button className='mx-2' variant='danger' onClick={props.logout}>Logout</Button>
                            <Button className='mx-2' variant='success' onClick={handleBackOfficeClick}>BackOffice</Button>
                            <Button className='mx-2' variant='success' onClick={handleFrontOfficeClick}>FrontOffice</Button>
                        </>
                    ) : (
                        <Button className='mx-2' variant='warning' onClick={() => navigate('/login')}>Login</Button>
                    )}
                </Navbar.Collapse>
            </Container>
        </Navbar>
    );
}



export default NavHeader;
