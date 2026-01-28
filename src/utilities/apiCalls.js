export default async function getHotspostImages() {
  const response = await fetch(
    process.env.NODE_ENV === "production"
      ? "/wp-json/wp/v2/hostpotimage?acf_format=standard"
      : "http://beautystar.dev.ensafe.it/wp-json/wp/v2/hostpotimage?acf_format=standard"
  );
  const data = await response.json();
  const images = data.map((image) => {
    return {
      imgUrl: image.acf.image,
      hotspots: image.acf.coordinates.map((coordinate) => {
        return {
          associated_image: coordinate.associated_image,
          nome: coordinate.nome,
          descrizione: coordinate.descrizione,
          x: Number(coordinate.x_coordinate),
          y: Number(coordinate.y_coordinate),
          content: <span style={{ backgroundColor: "white" }}>Test</span>,
          productUrl: coordinate.url_prodotto,
        };
      }),
    };
  });
  return images;
}
