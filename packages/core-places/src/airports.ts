export type Airport = {
  code: string
  name: string
  cityName: string
  /** Código IATA de ciudad, solo si existe y es distinto de los aeropuertos (p. ej. Nueva York: NYC = JFK + EWR + LGA). */
  cityGroup?: string
  countryCode: string
  countryName: string
  /** Coordenadas aproximadas (2 decimales), suficientes para elegir el aeropuerto más cercano (HU-003). */
  latitude: number
  longitude: number
}

// Catálogo inicial: aeropuertos de Colombia y destinos internacionales frecuentes desde Colombia.
// Se reemplaza por la API de lugares de Duffel en TE-05.
export const AIRPORTS: readonly Airport[] = [
  { code: 'BOG', name: 'El Dorado', cityName: 'Bogotá', countryCode: 'CO', countryName: 'Colombia', latitude: 4.7, longitude: -74.15 },
  { code: 'MDE', name: 'José María Córdova', cityName: 'Medellín', countryCode: 'CO', countryName: 'Colombia', latitude: 6.16, longitude: -75.42 },
  { code: 'EOH', name: 'Olaya Herrera', cityName: 'Medellín', countryCode: 'CO', countryName: 'Colombia', latitude: 6.22, longitude: -75.59 },
  { code: 'CLO', name: 'Alfonso Bonilla Aragón', cityName: 'Cali', countryCode: 'CO', countryName: 'Colombia', latitude: 3.54, longitude: -76.38 },
  { code: 'CTG', name: 'Rafael Núñez', cityName: 'Cartagena', countryCode: 'CO', countryName: 'Colombia', latitude: 10.44, longitude: -75.51 },
  { code: 'BAQ', name: 'Ernesto Cortissoz', cityName: 'Barranquilla', countryCode: 'CO', countryName: 'Colombia', latitude: 10.89, longitude: -74.78 },
  { code: 'SMR', name: 'Simón Bolívar', cityName: 'Santa Marta', countryCode: 'CO', countryName: 'Colombia', latitude: 11.12, longitude: -74.23 },
  { code: 'ADZ', name: 'Gustavo Rojas Pinilla', cityName: 'San Andrés', countryCode: 'CO', countryName: 'Colombia', latitude: 12.58, longitude: -81.71 },
  { code: 'PVA', name: 'El Embrujo', cityName: 'Providencia', countryCode: 'CO', countryName: 'Colombia', latitude: 13.36, longitude: -81.36 },
  { code: 'BGA', name: 'Palonegro', cityName: 'Bucaramanga', countryCode: 'CO', countryName: 'Colombia', latitude: 7.13, longitude: -73.18 },
  { code: 'PEI', name: 'Matecaña', cityName: 'Pereira', countryCode: 'CO', countryName: 'Colombia', latitude: 4.81, longitude: -75.74 },
  { code: 'AXM', name: 'El Edén', cityName: 'Armenia', countryCode: 'CO', countryName: 'Colombia', latitude: 4.45, longitude: -75.77 },
  { code: 'MZL', name: 'La Nubia', cityName: 'Manizales', countryCode: 'CO', countryName: 'Colombia', latitude: 5.03, longitude: -75.46 },
  { code: 'CUC', name: 'Camilo Daza', cityName: 'Cúcuta', countryCode: 'CO', countryName: 'Colombia', latitude: 7.93, longitude: -72.51 },
  { code: 'MTR', name: 'Los Garzones', cityName: 'Montería', countryCode: 'CO', countryName: 'Colombia', latitude: 8.82, longitude: -75.83 },
  { code: 'VUP', name: 'Alfonso López Pumarejo', cityName: 'Valledupar', countryCode: 'CO', countryName: 'Colombia', latitude: 10.44, longitude: -73.25 },
  { code: 'RCH', name: 'Almirante Padilla', cityName: 'Riohacha', countryCode: 'CO', countryName: 'Colombia', latitude: 11.53, longitude: -72.93 },
  { code: 'NVA', name: 'Benito Salas', cityName: 'Neiva', countryCode: 'CO', countryName: 'Colombia', latitude: 2.95, longitude: -75.29 },
  { code: 'IBE', name: 'Perales', cityName: 'Ibagué', countryCode: 'CO', countryName: 'Colombia', latitude: 4.42, longitude: -75.13 },
  { code: 'PSO', name: 'Antonio Nariño', cityName: 'Pasto', countryCode: 'CO', countryName: 'Colombia', latitude: 1.4, longitude: -77.29 },
  { code: 'PPN', name: 'Guillermo León Valencia', cityName: 'Popayán', countryCode: 'CO', countryName: 'Colombia', latitude: 2.45, longitude: -76.61 },
  { code: 'VVC', name: 'La Vanguardia', cityName: 'Villavicencio', countryCode: 'CO', countryName: 'Colombia', latitude: 4.17, longitude: -73.61 },
  { code: 'LET', name: 'Alfredo Vásquez Cobo', cityName: 'Leticia', countryCode: 'CO', countryName: 'Colombia', latitude: -4.19, longitude: -69.94 },
  { code: 'EYP', name: 'El Alcaraván', cityName: 'Yopal', countryCode: 'CO', countryName: 'Colombia', latitude: 5.32, longitude: -72.38 },
  { code: 'CZU', name: 'Las Brujas', cityName: 'Corozal', countryCode: 'CO', countryName: 'Colombia', latitude: 9.33, longitude: -75.29 },
  { code: 'UIB', name: 'El Caraño', cityName: 'Quibdó', countryCode: 'CO', countryName: 'Colombia', latitude: 5.69, longitude: -76.64 },
  { code: 'AUC', name: 'Santiago Pérez Quiroz', cityName: 'Arauca', countryCode: 'CO', countryName: 'Colombia', latitude: 7.07, longitude: -70.74 },
  { code: 'TCO', name: 'La Florida', cityName: 'Tumaco', countryCode: 'CO', countryName: 'Colombia', latitude: 1.81, longitude: -78.75 },
  { code: 'APO', name: 'Antonio Roldán Betancourt', cityName: 'Apartadó', countryCode: 'CO', countryName: 'Colombia', latitude: 7.81, longitude: -76.72 },
  { code: 'MIA', name: 'Internacional de Miami', cityName: 'Miami', countryCode: 'US', countryName: 'Estados Unidos', latitude: 25.79, longitude: -80.29 },
  { code: 'FLL', name: 'Fort Lauderdale-Hollywood', cityName: 'Fort Lauderdale', countryCode: 'US', countryName: 'Estados Unidos', latitude: 26.07, longitude: -80.15 },
  { code: 'MCO', name: 'Internacional de Orlando', cityName: 'Orlando', countryCode: 'US', countryName: 'Estados Unidos', latitude: 28.43, longitude: -81.31 },
  { code: 'JFK', name: 'John F. Kennedy', cityName: 'Nueva York', cityGroup: 'NYC', countryCode: 'US', countryName: 'Estados Unidos', latitude: 40.64, longitude: -73.78 },
  { code: 'EWR', name: 'Newark Liberty', cityName: 'Nueva York', cityGroup: 'NYC', countryCode: 'US', countryName: 'Estados Unidos', latitude: 40.69, longitude: -74.17 },
  { code: 'LGA', name: 'LaGuardia', cityName: 'Nueva York', cityGroup: 'NYC', countryCode: 'US', countryName: 'Estados Unidos', latitude: 40.78, longitude: -73.87 },
  { code: 'LAX', name: 'Internacional de Los Ángeles', cityName: 'Los Ángeles', countryCode: 'US', countryName: 'Estados Unidos', latitude: 33.94, longitude: -118.41 },
  { code: 'MAD', name: 'Adolfo Suárez Madrid-Barajas', cityName: 'Madrid', countryCode: 'ES', countryName: 'España', latitude: 40.47, longitude: -3.56 },
  { code: 'BCN', name: 'Josep Tarradellas Barcelona-El Prat', cityName: 'Barcelona', countryCode: 'ES', countryName: 'España', latitude: 41.3, longitude: 2.08 },
  { code: 'MEX', name: 'Benito Juárez', cityName: 'Ciudad de México', countryCode: 'MX', countryName: 'México', latitude: 19.44, longitude: -99.07 },
  { code: 'NLU', name: 'Felipe Ángeles', cityName: 'Ciudad de México', countryCode: 'MX', countryName: 'México', latitude: 19.74, longitude: -99.02 },
  { code: 'CUN', name: 'Internacional de Cancún', cityName: 'Cancún', countryCode: 'MX', countryName: 'México', latitude: 21.04, longitude: -86.87 },
  { code: 'PTY', name: 'Tocumen', cityName: 'Panamá', countryCode: 'PA', countryName: 'Panamá', latitude: 9.07, longitude: -79.38 },
  { code: 'PUJ', name: 'Punta Cana', cityName: 'Punta Cana', countryCode: 'DO', countryName: 'República Dominicana', latitude: 18.57, longitude: -68.36 },
  { code: 'SDQ', name: 'Las Américas', cityName: 'Santo Domingo', countryCode: 'DO', countryName: 'República Dominicana', latitude: 18.43, longitude: -69.67 },
  { code: 'AUA', name: 'Reina Beatrix', cityName: 'Aruba', countryCode: 'AW', countryName: 'Aruba', latitude: 12.5, longitude: -70.02 },
  { code: 'CUR', name: 'Hato', cityName: 'Curazao', countryCode: 'CW', countryName: 'Curazao', latitude: 12.19, longitude: -68.96 },
  { code: 'HAV', name: 'José Martí', cityName: 'La Habana', countryCode: 'CU', countryName: 'Cuba', latitude: 22.99, longitude: -82.41 },
  { code: 'SJO', name: 'Juan Santamaría', cityName: 'San José', countryCode: 'CR', countryName: 'Costa Rica', latitude: 9.99, longitude: -84.21 },
  { code: 'UIO', name: 'Mariscal Sucre', cityName: 'Quito', countryCode: 'EC', countryName: 'Ecuador', latitude: -0.13, longitude: -78.36 },
  { code: 'GYE', name: 'José Joaquín de Olmedo', cityName: 'Guayaquil', countryCode: 'EC', countryName: 'Ecuador', latitude: -2.16, longitude: -79.88 },
  { code: 'LIM', name: 'Jorge Chávez', cityName: 'Lima', countryCode: 'PE', countryName: 'Perú', latitude: -12.02, longitude: -77.11 },
  { code: 'SCL', name: 'Arturo Merino Benítez', cityName: 'Santiago de Chile', countryCode: 'CL', countryName: 'Chile', latitude: -33.39, longitude: -70.79 },
  { code: 'EZE', name: 'Ministro Pistarini (Ezeiza)', cityName: 'Buenos Aires', cityGroup: 'BUE', countryCode: 'AR', countryName: 'Argentina', latitude: -34.82, longitude: -58.54 },
  { code: 'AEP', name: 'Aeroparque Jorge Newbery', cityName: 'Buenos Aires', cityGroup: 'BUE', countryCode: 'AR', countryName: 'Argentina', latitude: -34.56, longitude: -58.42 },
  { code: 'GRU', name: 'Guarulhos', cityName: 'São Paulo', countryCode: 'BR', countryName: 'Brasil', latitude: -23.43, longitude: -46.47 },
  { code: 'CCS', name: 'Simón Bolívar (Maiquetía)', cityName: 'Caracas', countryCode: 'VE', countryName: 'Venezuela', latitude: 10.6, longitude: -66.99 },
]
