export type Airport = {
  code: string
  name: string
  cityName: string
  /** Código IATA de ciudad, solo si existe y es distinto de los aeropuertos (p. ej. Nueva York: NYC = JFK + EWR + LGA). */
  cityGroup?: string
  countryCode: string
  countryName: string
}

// Catálogo inicial: aeropuertos de Colombia y destinos internacionales frecuentes desde Colombia.
// Se reemplaza por la API de lugares de Duffel en TE-05.
export const AIRPORTS: readonly Airport[] = [
  { code: 'BOG', name: 'El Dorado', cityName: 'Bogotá', countryCode: 'CO', countryName: 'Colombia' },
  { code: 'MDE', name: 'José María Córdova', cityName: 'Medellín', countryCode: 'CO', countryName: 'Colombia' },
  { code: 'EOH', name: 'Olaya Herrera', cityName: 'Medellín', countryCode: 'CO', countryName: 'Colombia' },
  { code: 'CLO', name: 'Alfonso Bonilla Aragón', cityName: 'Cali', countryCode: 'CO', countryName: 'Colombia' },
  { code: 'CTG', name: 'Rafael Núñez', cityName: 'Cartagena', countryCode: 'CO', countryName: 'Colombia' },
  { code: 'BAQ', name: 'Ernesto Cortissoz', cityName: 'Barranquilla', countryCode: 'CO', countryName: 'Colombia' },
  { code: 'SMR', name: 'Simón Bolívar', cityName: 'Santa Marta', countryCode: 'CO', countryName: 'Colombia' },
  { code: 'ADZ', name: 'Gustavo Rojas Pinilla', cityName: 'San Andrés', countryCode: 'CO', countryName: 'Colombia' },
  { code: 'PVA', name: 'El Embrujo', cityName: 'Providencia', countryCode: 'CO', countryName: 'Colombia' },
  { code: 'BGA', name: 'Palonegro', cityName: 'Bucaramanga', countryCode: 'CO', countryName: 'Colombia' },
  { code: 'PEI', name: 'Matecaña', cityName: 'Pereira', countryCode: 'CO', countryName: 'Colombia' },
  { code: 'AXM', name: 'El Edén', cityName: 'Armenia', countryCode: 'CO', countryName: 'Colombia' },
  { code: 'MZL', name: 'La Nubia', cityName: 'Manizales', countryCode: 'CO', countryName: 'Colombia' },
  { code: 'CUC', name: 'Camilo Daza', cityName: 'Cúcuta', countryCode: 'CO', countryName: 'Colombia' },
  { code: 'MTR', name: 'Los Garzones', cityName: 'Montería', countryCode: 'CO', countryName: 'Colombia' },
  { code: 'VUP', name: 'Alfonso López Pumarejo', cityName: 'Valledupar', countryCode: 'CO', countryName: 'Colombia' },
  { code: 'RCH', name: 'Almirante Padilla', cityName: 'Riohacha', countryCode: 'CO', countryName: 'Colombia' },
  { code: 'NVA', name: 'Benito Salas', cityName: 'Neiva', countryCode: 'CO', countryName: 'Colombia' },
  { code: 'IBE', name: 'Perales', cityName: 'Ibagué', countryCode: 'CO', countryName: 'Colombia' },
  { code: 'PSO', name: 'Antonio Nariño', cityName: 'Pasto', countryCode: 'CO', countryName: 'Colombia' },
  { code: 'PPN', name: 'Guillermo León Valencia', cityName: 'Popayán', countryCode: 'CO', countryName: 'Colombia' },
  { code: 'VVC', name: 'La Vanguardia', cityName: 'Villavicencio', countryCode: 'CO', countryName: 'Colombia' },
  { code: 'LET', name: 'Alfredo Vásquez Cobo', cityName: 'Leticia', countryCode: 'CO', countryName: 'Colombia' },
  { code: 'EYP', name: 'El Alcaraván', cityName: 'Yopal', countryCode: 'CO', countryName: 'Colombia' },
  { code: 'CZU', name: 'Las Brujas', cityName: 'Corozal', countryCode: 'CO', countryName: 'Colombia' },
  { code: 'UIB', name: 'El Caraño', cityName: 'Quibdó', countryCode: 'CO', countryName: 'Colombia' },
  { code: 'AUC', name: 'Santiago Pérez Quiroz', cityName: 'Arauca', countryCode: 'CO', countryName: 'Colombia' },
  { code: 'TCO', name: 'La Florida', cityName: 'Tumaco', countryCode: 'CO', countryName: 'Colombia' },
  { code: 'APO', name: 'Antonio Roldán Betancourt', cityName: 'Apartadó', countryCode: 'CO', countryName: 'Colombia' },
  { code: 'MIA', name: 'Internacional de Miami', cityName: 'Miami', countryCode: 'US', countryName: 'Estados Unidos' },
  { code: 'FLL', name: 'Fort Lauderdale-Hollywood', cityName: 'Fort Lauderdale', countryCode: 'US', countryName: 'Estados Unidos' },
  { code: 'MCO', name: 'Internacional de Orlando', cityName: 'Orlando', countryCode: 'US', countryName: 'Estados Unidos' },
  { code: 'JFK', name: 'John F. Kennedy', cityName: 'Nueva York', cityGroup: 'NYC', countryCode: 'US', countryName: 'Estados Unidos' },
  { code: 'EWR', name: 'Newark Liberty', cityName: 'Nueva York', cityGroup: 'NYC', countryCode: 'US', countryName: 'Estados Unidos' },
  { code: 'LGA', name: 'LaGuardia', cityName: 'Nueva York', cityGroup: 'NYC', countryCode: 'US', countryName: 'Estados Unidos' },
  { code: 'LAX', name: 'Internacional de Los Ángeles', cityName: 'Los Ángeles', countryCode: 'US', countryName: 'Estados Unidos' },
  { code: 'MAD', name: 'Adolfo Suárez Madrid-Barajas', cityName: 'Madrid', countryCode: 'ES', countryName: 'España' },
  { code: 'BCN', name: 'Josep Tarradellas Barcelona-El Prat', cityName: 'Barcelona', countryCode: 'ES', countryName: 'España' },
  { code: 'MEX', name: 'Benito Juárez', cityName: 'Ciudad de México', countryCode: 'MX', countryName: 'México' },
  { code: 'NLU', name: 'Felipe Ángeles', cityName: 'Ciudad de México', countryCode: 'MX', countryName: 'México' },
  { code: 'CUN', name: 'Internacional de Cancún', cityName: 'Cancún', countryCode: 'MX', countryName: 'México' },
  { code: 'PTY', name: 'Tocumen', cityName: 'Panamá', countryCode: 'PA', countryName: 'Panamá' },
  { code: 'PUJ', name: 'Punta Cana', cityName: 'Punta Cana', countryCode: 'DO', countryName: 'República Dominicana' },
  { code: 'SDQ', name: 'Las Américas', cityName: 'Santo Domingo', countryCode: 'DO', countryName: 'República Dominicana' },
  { code: 'AUA', name: 'Reina Beatrix', cityName: 'Aruba', countryCode: 'AW', countryName: 'Aruba' },
  { code: 'CUR', name: 'Hato', cityName: 'Curazao', countryCode: 'CW', countryName: 'Curazao' },
  { code: 'HAV', name: 'José Martí', cityName: 'La Habana', countryCode: 'CU', countryName: 'Cuba' },
  { code: 'SJO', name: 'Juan Santamaría', cityName: 'San José', countryCode: 'CR', countryName: 'Costa Rica' },
  { code: 'UIO', name: 'Mariscal Sucre', cityName: 'Quito', countryCode: 'EC', countryName: 'Ecuador' },
  { code: 'GYE', name: 'José Joaquín de Olmedo', cityName: 'Guayaquil', countryCode: 'EC', countryName: 'Ecuador' },
  { code: 'LIM', name: 'Jorge Chávez', cityName: 'Lima', countryCode: 'PE', countryName: 'Perú' },
  { code: 'SCL', name: 'Arturo Merino Benítez', cityName: 'Santiago de Chile', countryCode: 'CL', countryName: 'Chile' },
  { code: 'EZE', name: 'Ministro Pistarini (Ezeiza)', cityName: 'Buenos Aires', cityGroup: 'BUE', countryCode: 'AR', countryName: 'Argentina' },
  { code: 'AEP', name: 'Aeroparque Jorge Newbery', cityName: 'Buenos Aires', cityGroup: 'BUE', countryCode: 'AR', countryName: 'Argentina' },
  { code: 'GRU', name: 'Guarulhos', cityName: 'São Paulo', countryCode: 'BR', countryName: 'Brasil' },
  { code: 'CCS', name: 'Simón Bolívar (Maiquetía)', cityName: 'Caracas', countryCode: 'VE', countryName: 'Venezuela' },
]
