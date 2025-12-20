"use client"
import { useEffect, useState } from "react"
import Link from "next/link"
import Image from "next/image"
import { Heading } from "@medusajs/ui"
// Importar los componentes base de Swiper
import { Swiper, SwiperSlide } from 'swiper/react';
// Importar los estilos de Swiper
import 'swiper/css';
import 'swiper/css/pagination';

// Importar los módulos que deseas usar (ej. Paginated)
import { Pagination, Autoplay } from 'swiper/modules';

// --- SIMULACIÓN DE DATOS DE LA API DE MEDUSA ---
// En una aplicación real, usarías un hook de datos o el cliente de Medusa.
const mockProducts = [
  { id: "prod_001", title: "Poleras", thumbnail: "https://external-content.duckduckgo.com/iu/?u=https%3A%2F%2Fnautica.cl%2Fcdn%2Fshop%2Fcollections%2FPOLERAS_M_2048x.jpg%3Fv%3D1724446165&f=1&nofb=1&ipt=a14a773a4ab61326bc71d871fa778aba0cb689acf067b96c6cc86501fc05a7bc", handle: "categories/poleras", price: "" },
  { id: "prod_002", title: "Polerones", thumbnail: "https://external-content.duckduckgo.com/iu/?u=https%3A%2F%2Fgearmoose.com%2Fwp-content%2Fuploads%2F2020%2F11%2FBest_Mens_Hoodies-2048x1281.jpg&f=1&nofb=1&ipt=30109b2ee3605f713a396299537f35073e0af91aac0ae3f7cf68abb778de0fd3", handle: "categories/polerones", price: "" },
  { id: "prod_003", title: "Pantalones", thumbnail: "https://external-content.duckduckgo.com/iu/?u=https%3A%2F%2Fimages.pexels.com%2Fphotos%2F1598507%2Fpexels-photo-1598507.jpeg%3Fcs%3Dsrgb%26dl%3Dpexels-mnzoutfits-1598507.jpg%26fm%3Djpg&f=1&nofb=1&ipt=1aed8929c8468cb2c8cdedb6ab32c4bfd321a5451c727829a8e7055720bd7e20", handle: "categories/pantalones", price: "" },
  { id: "prod_004", title: "Accesorios", thumbnail: "https://external-content.duckduckgo.com/iu/?u=https%3A%2F%2Fshoppingonline.b-cdn.net%2Fwp-content%2Fuploads%2F2023%2F09%2FWomen-Accessories-1024x701.png&f=1&nofb=1&ipt=9a44c029d419c0087d5ad5f16e95c1e7f9471f446f1643821530ad573093cfd9", handle: "categories/accesorios", price: "" },
];

// Función simulada para obtener productos (Reemplazar con lógica real de Medusa)
const fetchProducts = async () => {
  // Aquí es donde llamarías al cliente de Medusa para obtener los productos:
  // const { products } = await medusaClient.products.list({ limit: 4 });
  // return products;
  
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve(mockProducts);
    }, 500);
  });
};

// ---------------------------------------------------

const Hero = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  // Efecto para cargar los productos al montar el componente
  useEffect(() => {
    fetchProducts().then((data) => {
      setProducts(data as any);
      setLoading(false);
    });
  }, []);

  if (loading) {
    return <div className="h-[75vh] w-full flex items-center justify-center">Cargando productos...</div>
  }

  return (
    <div className="h-[75vh] w-full relative">
      <div className="absolute inset-0 z-10 flex flex-col justify-center items-center text-center p-4 gap-6 pointer-events-none">
        <Heading
          level="h2"
          className="text-6xl leading-10 text-white font-bold drop-shadow-lg"
        >
          Nuestros productos
        </Heading>
      </div>

      <Swiper
        // Opciones del Swiper
        spaceBetween={0} // Espacio entre slides
        slidesPerView={1} // Cuántos slides se ven a la vez
        loop={true} // Bucle infinito
        autoplay={{
          delay: 5000,
          disableOnInteraction: false,
        }}
        pagination={{ 
          clickable: true,
          type: 'bullets', // Puedes usar 'fraction', 'progressbar' o 'custom'
        }}
        modules={[Pagination, Autoplay]} // Módulos a usar
        className="h-full w-full"
      >
        {products.map((product: any) => (
          <SwiperSlide key={product.id}>
            <Link href={`/${product.handle}`} passHref>
              <div className="relative w-full h-full cursor-pointer">
                
                {/* Imagen del producto: Se usa un div y background-image por simplicidad en Swiper, 
                    o puedes usar <Image> con la prop fill. */}
                    
                <div
                  className="w-full h-full bg-cover bg-center transition-all duration-500 hover:scale-[1.03]"
                  style={{ backgroundImage: `url(${product.thumbnail})` }}
                  aria-label={`Ver producto: ${product.title}`}
                >
                  {/* Overlay oscuro para mejorar la legibilidad del texto */}
                  <div className="absolute inset-0 bg-black opacity-30"></div>
                  
                  {/* Contenido del Slide */}
                  <div className="absolute inset-0 z-20 flex flex-col justify-end p-8 text-white">
                    <Heading level="h3" className="text-6xl font-semibold mb-2 drop-shadow-md">
                      {product.title}
                    </Heading>
                    <span className="text-xl font-medium drop-shadow-sm">
                      {product.price}
                    </span>
                  </div>
                </div>

                {/* Si usas Next/Image, quedaría así:
                <Image
                    src={product.thumbnail}
                    alt={product.title}
                    fill
                    sizes="100vw"
                    style={{ objectFit: "cover" }}
                    className="transition-all duration-500 hover:scale-[1.03]"
                />
                */}
              </div>
            </Link>
          </SwiperSlide>
        ))}
        {/* Aquí puedes añadir slides estáticos de banners si lo deseas */}
      </Swiper>
    </div>
  )
}

export default Hero