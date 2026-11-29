import slider1 from "../assets/slider1.webp";
import slider2 from "../assets/slider2.webp";
const Slider = () => {
    return (
        <div id="carouselExampleInterval" className="carousel slide" data-bs-ride="carousel">
            <div className="carousel-inner">
                <div className="carousel-item active" data-bs-interval="3000">
                    <img
                        src={slider1}
                        className="d-block w-100"
                        style={{ height: '20%', width: '100%' }} 
                        alt="Slide 1"
                    />
                </div>
                <div className="carousel-item" data-bs-interval="3000">
                    <img
                        src={slider2}
                        className="d-block w-100"
                        style={{ height: '10%', width: '100%' }}
                        alt="Slide 2"
                    />
                </div>
            </div>
            <button className="carousel-control-prev" type="button" data-bs-target="#carouselExampleInterval" data-bs-slide="prev">
                <span className="carousel-control-prev-icon" aria-hidden="true"></span>
                <span className="visually-hidden">Previous</span>
            </button>
            <button className="carousel-control-next" type="button" data-bs-target="#carouselExampleInterval" data-bs-slide="next">
                <span className="carousel-control-next-icon" aria-hidden="true"></span>
                <span className="visually-hidden">Next</span>
            </button>
        </div>
    );
};

export default Slider;
