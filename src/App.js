import logo from "./logo.svg";
import "./App.css";
import ImageMapper from "react-image-mapper";
import { useEffect, useRef, useState } from "react";
import getHotspostImages from "./utilities/apiCalls.js";
import { Button, Carousel, Col, Row } from "antd";
import ImageHotspots from "react-image-hotspots";
// import "slick-carousel/slick/slick.css";
// import "slick-carousel/slick/slick-theme.css";
import React from "react";
import Slider from "react-slick";
import ImageHotspot from "./components/HotspotComponent.js";
const isMobile = () => window.matchMedia("(min-width: 768px)").matches;
const isTablet = () => window.matchMedia("(min-width: 1500px)").matches;
function App() {
  const [windowWidth, setWindowWidth] = useState(window.innerWidth);

  useEffect(() => {
    // Function to send height to the parent
    const sendHeight = () => {
      const appDiv = document.querySelector("#root"); // Select the div with classname 'App'
      if (appDiv) {
        const height = appDiv.scrollHeight; // Get the height of the App div
        window.parent.postMessage({ type: "resize-iframe", height }, "*"); // Send height to parent
      }
    };

    // Send height on load
    sendHeight();

    // Optionally, add listeners for any dynamic content changes
    // For example, if using a library like React Router, send height when the route changes
    // sendHeight(); // after route change

    // You can also set an interval to check periodically (if needed)
    const intervalId = setInterval(sendHeight, 500);

    return () => clearInterval(intervalId);
  }, []);

  useEffect(() => {
    const handleResize = () => {
      setWindowWidth(window.innerWidth);
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);
  const [images, setImages] = useState(null);
  const [selectedImg, setSelectedImg] = useState(null);
  const [selectedNome, setSelectedNome] = useState(null);
  const [selectedDescrizione, setSelectedDescrizione] = useState(null);
  const [selectedProductUrl, setselectedProductUrl] = useState(null);
  const [hoveredArea, setHoveredArea] = useState(null);
  const [slideIndex, setSlideIndex] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [startX, setStartX] = useState(0);
  let sliderRef = useRef(null);
  const settings = {
    dots: false,
    arrows: false,
    infinite: true,
    speed: 500,
    slidesToShow: 1,
    slidesToScroll: 1,
    beforeChange: (current, next) => setSlideIndex(next),
  };
  useEffect(() => {
    getImages();
  }, []);
  async function getImages() {
    let data = await getHotspostImages();
    setImages(data);
    console.log(data);
  }
  const handleClick = (area) => {
    alert(`You clicked on ${area.name}`);
  };

  const getAreas = (item) => {
    return item.hotspots.map((coordinate, index) => {
      const isHovered = hoveredArea === index.toString();
      const radius = isHovered ? 25 : 15; // Increase radius on hover
      return {
        id: `area-${index}`,
        name: index.toString(),
        shape: "circle",
        coords: [coordinate.x, coordinate.y, radius],
        preFillColor: "rgba(255, 255, 255, 0.5)",
        strokeColor: "gray",
        lineWidth: isHovered ? 3 : 1, // Increase stroke width on hover
      };
    });
  };

  const mapAreas = (item) => ({
    name: `map${item.imgUrl}`,
    areas: getAreas(item),
  });
  const handleMouseEnter = (area) => {
    setHoveredArea(parseInt(area.name));
  };

  const handleMouseLeave = () => {
    setHoveredArea(null);
  };
  // Definisci lo stile del cerchio
  const circleStyle = {
    display: "inline-block",
    width: "20px", // Dimensione iniziale del cerchio
    height: "20px",
    backgroundColor: "rgba(255, 255, 255, 0.5)", // Bianco trasparente
    borderRadius: "50%", // Rende il div un cerchio
    border: "2px solid black", // Bordo nero
    transition: "transform 0.3s ease", // Anima l'ingrandimento
  };
  function callbackSelectedHotspot(hotspot) {
    console.log(hotspot);
    if (hotspot.associated_image) setSelectedImg(hotspot.associated_image);
    setSelectedNome(hotspot.nome);
    setSelectedDescrizione(hotspot.descrizione);
    setselectedProductUrl(hotspot.productUrl);
  }
  const handleButtonClick = (product) => {
    window.parent.open("/prodotti-catalogo" + product, "_blank"); // Replace with your relative URL
  };
  // Definisci lo stile per l'hover (aumento di dimensione)
  const hoverStyle = {
    transform: "scale(1.5)", // Ingrandisce il cerchio del 50%
  };
  const secondColRef = useRef(null);
  const firstColRef = useRef(null);
  const adjustHeight = () => {
    if (!isTablet()) {
      const width = firstColRef.current.offsetWidth;
      let height;

      if (isMobile()) {
        // Calculate the height based on 16:10 aspect ratio for mobile
        height = (width * 10) / 16;
      } else {
        // Calculate the height based on 16:9 aspect ratio for desktop
        height = (width * 9) / 16;
      }

      // Set the calculated height
      firstColRef.current.style.height = `${height}px`;
      return;
    }
  };

  const handleKeyDown = (event) => {
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      sliderRef.current.prev();
      setSelectedImg(null);
      setSelectedNome(null);
      setSelectedDescrizione(null);
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      sliderRef.current.next();
      setSelectedImg(null);
      setSelectedNome(null);
      setSelectedDescrizione(null);
    }
  };

  const handleMouseDown = (e) => {
    setDragging(true);
    setStartX(e.clientX);
  };

  const handleMouseMove = (e) => {
    if (!dragging) return;

    const diff = e.clientX - startX;
    const threshold = 50; // Minimum movement to trigger slide change

    if (diff > threshold) {
      // Move to the previous slide
      sliderRef.current.prev();
    } else if (diff < -threshold) {
      // Move to the next slide
      sliderRef.current.next();
    }
  };

  const handleMouseUp = () => {
    setDragging(false);
    setStartX(0);
  };

  const handleSlideChange = (current) => {
    // setCurrentSlide(current);
  };

  useEffect(() => {
    const resizeObserver = new ResizeObserver((entries) => {
      for (let entry of entries) {
        if (entry.target === secondColRef.current) {
          if (firstColRef.current) {
            if (!isTablet()) {
              requestAnimationFrame(() => {
                adjustHeight();
              });
            } else {
              requestAnimationFrame(() => {
                firstColRef.current.style.height = `${entry.contentRect.height}px`;
              });
            }
          }
        }
      }
    });

    if (secondColRef.current) {
      resizeObserver.observe(secondColRef.current);
    }

    const handleResize = () => {
      adjustHeight();
    };

    window.addEventListener("resize", handleResize);

    return () => {
      if (secondColRef.current) {
        resizeObserver.unobserve(secondColRef.current);
      }
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  return (
    <div className="App">
      <link
        rel="stylesheet"
        type="text/css"
        charSet="UTF-8"
        href="https://cdnjs.cloudflare.com/ajax/libs/slick-carousel/1.6.0/slick.min.css"
      />
      <link
        rel="stylesheet"
        type="text/css"
        href="https://cdnjs.cloudflare.com/ajax/libs/slick-carousel/1.6.0/slick-theme.min.css"
      />
      <Row
        justify="space-between"
        style={{ alignItems: "stretch", display: "flex" }}
      >
        <Col
          xxl={18}
          xl={18}
          lg={24}
          md={24}
          sm={24}
          xs={24}
          style={{ height: "100%" }}
          ref={firstColRef}
          onKeyDownCapture={handleKeyDown}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
        >
          <Carousel
            ref={sliderRef}
            style={{ height: "100%", flex: "1" }}
            afterChange={handleSlideChange}
            autoplay={false}
            dots={false}
            arrows={false}
          >
            {images &&
              images.map((item, index) => (
                <div
                  key={index}
                  style={contentStyle}
                  className="containerForImg"
                >
                  <ImageHotspot
                    onPressHotspot={callbackSelectedHotspot}
                    src={item.imgUrl}
                    hotspots={item.hotspots}
                  />
                  <div
                    className="arrowControl"
                    onClick={() => {
                      sliderRef.current.next();
                      setSelectedImg(null);
                      setSelectedNome(null);
                      setSelectedDescrizione(null);
                    }}
                    style={{
                      backgroundImage: "url(./HotspotBorder.svg)",
                    }}
                  >
                    NEXT→
                  </div>
                  <div
                    className="arrowControl"
                    onClick={() => {
                      sliderRef.current.prev();
                      setSelectedImg(null);
                      setSelectedNome(null);
                      setSelectedDescrizione(null);
                    }}
                    style={{
                      top: "80%",
                      left: "5%",
                      backgroundImage: "url(./HotspotBorder.svg)",
                    }}
                  >
                    ←PREV
                  </div>
                </div>
              ))}
          </Carousel>
          {/* <Slider
            {...settings}
            style={{ height: 985 }}
            adaptiveHeight={true}
            ref={(slider) => {
              sliderRef = slider;
            }}
          >
            {images &&
              images.map((item, index) => (
                <div key={index} style={contentStyle} class="containerForImg">
                  <ImageHotspot
                    onPressHotspot={callbackSelectedHotspot}
                    src={item.imgUrl}
                    hotspots={item.hotspots}
                  />
                  <div
                    className="arrowControl"
                    onClick={() => {
                      sliderRef.slickGoTo(slideIndex - 1);
                      setSelectedImg(null);
                      setSelectedNome(null);
                      setSelectedDescrizione(null);
                    }}
                    style={{
                      backgroundImage: "url(./HotspotBorder.svg)",
                    }}
                  >
                    NEXT→
                  </div>
                  <div
                    className="arrowControl"
                    onClick={() => {
                      sliderRef.slickGoTo(slideIndex - 1);
                      setSelectedImg(null);
                      setSelectedNome(null);
                      setSelectedDescrizione(null);
                    }}
                    style={{
                      top: "80%",
                      left: "5%",
                      backgroundImage: "url(./HotspotBorder.svg)",
                    }}
                  >
                    ←PREV
                  </div>
                </div>
              ))}
          </Slider> */}
        </Col>
        <Col
          xxl={6}
          xl={6}
          lg={24}
          md={24}
          sm={24}
          xs={24}
          ref={secondColRef}
          style={{
            padding: 0,
            backgroundColor: "white",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            minHeight: 700,
          }}
        >
          {selectedImg ? (
            <Col span={24}>
              <Row
                justify={"center"}
                align={"middle"}
                style={{
                  fontFamily: "Inter",
                  fontSize: 18,
                  fontWeight: 400,
                }}
              >
                <Col>
                  <img
                    src={selectedImg}
                    alt="Selected"
                    style={{ width: "100%" }}
                  />
                  <Row
                    className="nomeProdotto"
                    style={{
                      paddingLeft: 40,
                      paddingRight: 40,
                      fontFamily: "Inter",
                      fontSize: 30,
                      marginTop: 30,
                      textAlign: "left",
                    }}
                    justify={"start"}
                  >
                    {selectedNome}
                  </Row>
                  <Row
                    className="descrizioneProdotto"
                    style={{
                      fontFamily: "Inter",
                      paddingLeft: 40,
                      paddingRight: 40,
                      fontSize: 18,
                      marginTop: 15,
                      textAlign: "left",
                    }}
                    justify={"start"}
                  >
                    {selectedDescrizione}
                  </Row>
                  {selectedProductUrl && (
                    <Row justify={"center"}>
                      <Button
                        block
                        onClick={() => handleButtonClick(selectedProductUrl)}
                        className="button"
                        size="large"
                        style={{
                          backgroundColor: "transparent",
                          backgroundImage: "./ButtonHotspot.svg",
                          borderRadius: 20,
                          borderRadius: 30,
                          fontFamily: "Inter",
                          fontSize: 32,
                          fontWeight: 500,
                          marginTop: 20,
                          paddingLeft: 40,
                          paddingRight: 40,
                        }}
                      >
                        SCOPRI
                      </Button>
                    </Row>
                  )}
                </Col>
              </Row>
            </Col>
          ) : (
            <Col span={24}>
              <Row
                justify={"center"}
                style={{
                  fontFamily: "Inter",
                  fontSize: 18,
                  fontWeight: 400,
                }}
              >
                Clicca sugli spot
              </Row>
              <Row
                justify={"center"}
                className="nomeProdotto"
                style={{
                  marginTop: 30,
                  fontFamily: "Inter",
                  fontSize: 32,
                  fontWeight: 400,
                  lineHeight: 1.7,
                }}
              >
                E SCOPRI I PRODOTTI <br />
                BEAUTY STAR
              </Row>
              <Row
                className="descrizioneProdotto"
                onClick={() => {
                  window.top.open("/contatti", "_blank");
                }}
                justify={"center"}
                style={{
                  cursor: "pointer",
                  marginTop: 120,
                  fontFamily: "Inter",
                  fontSize: 18,
                  fontWeight: 400,
                }}
              >
                Scopri di più su come acquistare
              </Row>
              <Row
                justify={"center"}
                style={{
                  marginTop: 5,
                  fontFamily: "Inter",
                  fontSize: 18,
                  fontWeight: 400,
                }}
              >
                <img src="./underline.png" />
              </Row>
            </Col>
          )}
        </Col>
      </Row>
    </div>
  );
}
const contentStyle = {
  margin: 0,
  height: "100%",
  color: "#fff",
  lineHeight: "160px",
  textAlign: "center",
  background: "transparent",
};
export default App;
