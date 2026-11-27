# SP-05 · Guía de investigación con usuarios

**Sprint:** 0 · **Meta:** 8 entrevistas y 5 pruebas de usabilidad que confirmen o ajusten las prioridades del R1.

## 1. Preguntas que queremos responder

1. ¿Cómo buscan y comparan hoy vuelos y hoteles los viajeros en Colombia? ¿Qué sitios y apps usan, y en qué orden?
2. ¿Qué tan importante es el precio en vivo frente a un precio indicativo con su antigüedad? *(Decide el enfoque de SP-01.)*
3. ¿Usarían alertas de precio? ¿Por qué canal: push, correo o WhatsApp?
4. ¿Qué les genera desconfianza al salir hacia otro sitio para comprar?
5. ¿Planean desde el celular, desde el computador o con ambos?

## 2. Perfil de participantes (8)

| Perfil | Cupos | Criterio |
|--------|-------|----------|
| Viajero de ocio sensible al precio (persona "Laura") | 3 | Viajó en avión por placer en los últimos 12 meses; comparó precios antes de comprar. |
| Viajero de negocios frecuente (persona "Andrés") | 3 | 6 o más vuelos al año por trabajo; compra él mismo o elige el vuelo. |
| Quien organiza un viaje familiar (persona "Familia Gómez") | 2 | Organizó un viaje internacional con hijos en los últimos 2 años. |

Mezcla de ciudades: Bogotá, Medellín, Cali y la Costa. Al menos 3 personas que compran principalmente desde el celular.

### Filtro de selección (*screener*)
1. ¿Cuántos vuelos tomaste en los últimos 12 meses? *(Excluir: 0)*
2. ¿Por qué motivo viajaste: ocio, trabajo o familia?
3. ¿Quién eligió y compró los tiquetes?
4. ¿Qué sitios o apps usaste para buscar? *(Excluir: trabaja en una agencia de viajes o en una aerolínea)*
5. ¿Desde qué dispositivo compraste?

## 3. Guion de entrevista (45 minutos)

**Apertura (5 min).** Presentación, consentimiento de grabación y tratamiento de datos (Ley 1581). Aclarar que no hay respuestas correctas.

**Último viaje (15 min).**
- Cuéntame tu último viaje en avión, desde que pensaste en viajar hasta que compraste.
- ¿Dónde buscaste? ¿Cuántos sitios abriste? ¿Por qué esos?
- ¿Qué te hizo decidir? ¿Qué casi te hace desistir?
- ¿Hubo algún precio que cambió entre que lo viste y fuiste a pagar? ¿Qué sentiste?

**Comparación y confianza (10 min).**
- Cuando un sitio te manda a otro para comprar, ¿qué haces? ¿Qué revisas?
- Si un sitio te muestra "precio visto hace 2 días", ¿lo usarías? ¿Para qué sí y para qué no?

**Alertas y planeación (10 min).**
- ¿Alguna vez esperaste a que bajara un precio? ¿Cómo lo seguiste?
- Si una app te avisara que bajó un precio, ¿cómo querrías enterarte? ¿Con qué frecuencia te parece aceptable?

**Cierre (5 min).** Si pudieras pedirle una sola cosa a una app de viajes, ¿cuál sería?

## 4. Prueba de usabilidad del prototipo (30 minutos, 5 participantes)

Se piensa en voz alta. Se mide si la persona logra cada tarea, cuánto tarda y cuántos errores comete.

| # | Tarea | Éxito |
|---|-------|-------|
| T1 | "Busca un vuelo de ida y vuelta de Cali a Cartagena para el puente festivo de enero, para 2 adultos." | Llega a resultados con los datos correctos. |
| T2 | "Encuentra la opción directa más barata." | Usa el filtro de escalas o el orden "Más barato". |
| T3 | "Antes de comprar, revisa si incluye maleta de bodega." | Encuentra la información de equipaje. |
| T4 | "Quieres que te avisen si baja el precio." | Crea la alerta. |
| T5 | "Ve al sitio donde lo comprarías." | Llega a la pantalla puente y entiende que va a otro sitio. |

Preguntas al terminar: ¿qué te confundió? ¿Confiarías en este sitio? ¿Lo usarías en lugar de lo que usas hoy?

## 5. Síntesis

- Notas por sesión en una plantilla común: citas textuales, momentos de dolor y sitios mencionados.
- Mapa de afinidad, agrupando hallazgos por tema.
- Entregable: los 5 hallazgos principales, cada uno con su evidencia y el cambio que propone al backlog (historia, prioridad o release).

## 6. Prototipo

El prototipo para T1–T5 cubre: inicio con buscador → resultados con filtros → detalle → crear alerta → pantalla puente.

**Bloqueo:** el conector de Figma de esta sesión necesita autorización. Se activa con `/mcp` en Claude Code. Si prefieres no usar Figma, el prototipo puede hacerse como diseño navegable en claude.ai.
