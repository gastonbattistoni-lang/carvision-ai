# CarVision AI - Asistente Inteligente de Fotografía para Concesionarios de Autos Usados

CarVision AI es un prototipo funcional (MVP) diseñado para optimizar el proceso de publicación y venta de vehículos usados mediante el análisis automatizado de fotografías. Esta aplicación actúa como un fotógrafo profesional de automóviles y un asesor comercial, guiando a vendedores para que sus publicaciones destaquen en los portales de internet y se vendan más rápido.

---

## 🛠️ Cómo Iniciar la Aplicación

Dado que es una aplicación de cliente único (Single Page Application) sin dependencias externas:
1. Descarga o clona el repositorio.
2. Abre el archivo **[index.html](file:///c:/Users/gasst/.antigravity/Aplicacion%20IA%20Diplo%20UTN/index.html)** directamente en cualquier navegador web moderno (Google Chrome, Microsoft Edge, Mozilla Firefox o Safari).
3. ¡Listo! La aplicación está lista para usar en su **Modo Demo**.
4. *(Opcional)* Si deseas ver análisis reales mediante Inteligencia Artificial, abre la pestaña **Configuración** e ingresa tu **Google Gemini API Key**.

---

## 📘 Fundamentos del Proyecto (Demostración Académica)

### 1. ¿Qué problema resuelve?
En el mercado digital de autos usados, la primera impresión es determinante. El comprador promedio toma la decisión de hacer clic en una publicación en menos de **2 segundos**, basándose casi exclusivamente en la foto de portada. 

Los problemas específicos que CarVision AI resuelve son:
* **Pérdida de Clicks e Interés**: Las fotos borrosas, oscuras o mal encuadradas reducen drásticamente el Click-Through Rate (CTR) de las publicaciones.
* **Depreciación del Vehículo**: Fotos tomadas en fondos sucios o con desorden transmiten la sensación de que el auto ha recibido un mal mantenimiento, lo que presiona los precios hacia abajo.
* **Mayor Tiempo en Inventario**: Las unidades con mala presentación tardan hasta un 35% más de tiempo en venderse, lo que incrementa los costos de stock de la agencia.
* **Falta de Estándares en Concesionarios**: En agencias grandes, diferentes vendedores toman fotos con criterios muy distintos. CarVision AI estandariza el control de calidad antes de que las imágenes se suban a internet.
* **Omisión de Ángulos Clave**: Los vendedores suelen olvidar registrar partes cruciales que el comprador busca (como el motor, el tablero encendido, el maletero o el estado de los neumáticos), lo que genera desconfianza.

### 2. ¿Qué tecnología de IA utiliza?
La aplicación utiliza un enfoque híbrido para garantizar su funcionamiento tanto de forma autónoma como conectada:
* **Modelos de Lenguaje Multimodales (VLMs)**: A través de la **API de Google Gemini** (modelos `gemini-1.5-flash` o `gemini-2.5-flash`), la aplicación envía imágenes codificadas en Base64 junto con instrucciones de sistema altamente estructuradas.
* **Ingeniería de Prompts Multimodal (Multimodal Prompt Engineering)**: Se le instruye a la IA a comportarse como un analista experto en fotografía automotriz y un redactor de contenidos de marketing digital para clasificar las imágenes, puntuar parámetros específicos (nitidez, encuadre, iluminación, fondo) y detectar ángulos ausentes.
* **Simulador de Análisis por Visión de Computadora**: Para el **Modo Demo**, la aplicación cuenta con un motor local desarrollado en Javascript que analiza propiedades básicas de la imagen (como tamaño, dimensiones y metadata simulada) combinadas con el perfil del vehículo (marca, año, modelo) para estructurar un reporte fotográfico y comercial altamente interactivo.

### 3. ¿Por qué esta solución tiene valor comercial?
CarVision AI introduce un valor de negocio medible para concesionarias y vendedores profesionales en cuatro pilares:
1. **Aceleración de la Rotación del Inventario (LTS)**: Reducir el tiempo promedio en el que un auto permanece en stock. Las publicaciones con fotografías profesionales se venden hasta un **30% más rápido**, liberando capital de trabajo para la empresa.
2. **Optimización del Margen de Ganancia**: Una presentación visual premium justifica un precio de venta más alto. Se estima que una buena sesión de fotos bien estructurada permite mantener el precio de lista original sin aplicar descuentos rápidos de negociación (ganancia de hasta 5-10% en el precio de cierre).
3. **Eficiencia Operativa Automatizada**: En lugar de que un gerente de marketing o un fotógrafo profesional contratado revise manualmente las fotos de cada auto de la flota, el vendedor en el lote recibe feedback inmediato en su teléfono. Sabe exactamente qué foto repetir y cuál usar de portada antes de publicar.
4. **Mejora del SEO y Conversión**: Generar automáticamente títulos optimizados y copys de ventas persuasivos (que destacan los atributos clave del auto y conectan emocionalmente con el comprador) incrementa las consultas de clientes calificados en portales como MercadoLibre o Kavak.
