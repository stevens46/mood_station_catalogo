# Mood Station — Catálogo digital

Sitio web estático para mostrar productos, ofertas y disponibilidad, y recibir consultas/pedidos por WhatsApp.

## 1. Cómo abrirlo
1. Descomprime la carpeta `mood_station_catalogo`.
2. Abre `index.html` en Chrome, Edge o Firefox.
3. Para publicarlo, sube toda la carpeta a un hosting estático (por ejemplo, GitHub Pages, Netlify o el hosting de tu dominio).

No requiere instalación de dependencias ni servidor para la vista básica.

## 2. IMPORTANTE: configura WhatsApp
Abre `js/config.js` y reemplaza:
```js
whatsappNumber: "51999999999"
```
por el número real de la tienda, con código de país y solo dígitos. Para Perú empieza por `51`. El número incluido es un marcador ficticio y la página no abrirá WhatsApp hasta que lo reemplaces.

## 3. Cómo editar productos, ofertas y stock
Abre `js/app.js` y busca el método `createProducts()` dentro de la clase `MoodStationApp`.

Cada producto se crea así:
```js
new Product({
  id: 9,
  name: "Polo de temporada",
  category: "Polos",
  price: 39.90,
  oldPrice: 49.90, // opcional: precio anterior
  stock: 3,
  description: "Descripción de la prenda",
  sizes: ["S", "M", "L"],
  colors: ["Negro", "Blanco"],
  image: "URL_DE_FOTO",
  offer: true,
  offerLabel: "-20%"
})
```

### Estados automáticos del inventario
La clase `Product` calcula el estado según `stock`:
- `0`: Agotado.
- `1 a 3`: Últimas unidades.
- `4 a 6`: A punto de agotarse.
- `7 o más`: Disponible.

Puedes modificar estos límites en el getter `stockStatus` de la clase `Product`.

**Los precios, fotografías y cantidades del catálogo inicial son datos demostrativos. No representan el inventario real de Mood Station.** Sustitúyelos antes de publicar.

## 4. Programación orientada a objetos
El proyecto usa clases ES6:
- `Product`: representa una prenda y calcula su disponibilidad y descuento.
- `ProductCatalog`: administra, busca y filtra productos.
- `ShoppingList`: administra las prendas agregadas al pedido.
- `WhatsAppService`: construye mensajes y abre la conversación de WhatsApp.
- `MoodStationApp`: coordina la interfaz y conecta las clases.

## 5. Fotografías
Las imágenes de demostración se cargan desde Unsplash y requieren conexión a Internet. Para la versión final, reemplázalas por fotografías propias de los productos y guarda las imágenes dentro de `assets/`.

## 6. Consideraciones antes de publicar
- Confirmar dirección, teléfono, horarios y redes oficiales.
- Reemplazar precios, stock y fotos demostrativas por datos reales.
- Confirmar tallas, colores, promociones, vigencia y condiciones de cada oferta.
- La web es un catálogo: no descuenta inventario automáticamente ni procesa pagos. El personal confirma la disponibilidad final por WhatsApp.
- Si varias personas editarán productos con frecuencia, será conveniente añadir posteriormente un panel de administración y una base de datos.

## 7. Estructura
```text
mood_station_catalogo/
├── index.html
├── README.md
├── css/
│   └── styles.css
├── js/
│   ├── app.js
│   └── config.js
└── assets/
```
