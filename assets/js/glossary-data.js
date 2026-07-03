/**
 * glossary-data.js — Contenido de glosarios por tema
 */
window.GlossaryRegistry = {
  markov: {
    title: 'Cadenas de Markov',
    intro: 'Símbolos y siglas usados en cadenas de Markov. Aquí solo se explica el significado, sin datos de ningún ejercicio.',
    modalIntro: 'Referencia rápida para leer fórmulas, tablas y resultados de Markov.',
    preview: [
      { html: '\\(\\pi\\)', label: 'distribución de estados' },
      { html: '\\(P\\)', label: 'matriz de transición' },
      { html: '\\(p_{ij}\\)', label: 'probabilidad de paso' }
    ],
    sections: [
      {
        title: 'Vectores de estado',
        terms: [
          { dt: '\\(\\pi\\)', dd: 'Vector de probabilidades que describe en qué estado está el sistema (o la proporción en cada estado).' },
          { dt: '\\(\\pi(0)\\)', dd: 'Distribución <strong>inicial</strong>: situación al comenzar el análisis (periodo 0).' },
          { dt: '\\(\\pi(n)\\)', dd: 'Distribución después de \\(n\\) pasos o periodos de evolución.' },
          { dt: '\\(\\pi\\) estable', dd: 'Distribución de <strong>largo plazo</strong> que ya no cambia al multiplicar por \\(P\\): \\(\\pi = \\pi P\\).' },
          { dt: '\\(n\\)', dd: 'Número de periodos transcurridos (años, meses, etapas).' }
        ]
      },
      {
        title: 'Matriz de transición',
        terms: [
          { dt: '\\(P\\)', dd: 'Matriz cuadrada de probabilidades de paso de un estado a otro.' },
          { dt: '\\(p_{ij}\\)', dd: 'Probabilidad de ir del estado \\(i\\) al estado \\(j\\) en un periodo. Cada fila de \\(P\\) debe sumar 1.' },
          { dt: 'Fila \\(i\\)', dd: 'Origen: desde qué estado sale la transición. Contiene todas las \\(p_{ij}\\) con ese \\(i\\).' },
          { dt: 'Columna \\(j\\)', dd: 'Destino: probabilidades de <em>llegar</em> al estado \\(j\\) desde cualquier origen.' },
          { dt: 'Diagonal \\(p_{ii}\\)', dd: 'Probabilidad de <strong>permanecer</strong> en el mismo estado (retención / fidelidad).' }
        ]
      },
      {
        title: 'Fórmulas y propiedades',
        terms: [
          { dt: '\\(\\pi(n+1) = \\pi(n) \\cdot P\\)', dd: 'Pronóstico un periodo adelante: multiplicar el vector actual por la matriz.' },
          { dt: 'Propiedad markoviana', dd: 'El futuro depende solo del estado <em>actual</em>, no de toda la historia pasada.' },
          { dt: 'Estado', dd: 'Situación discreta posible del sistema (mercado, cliente, ubicación, etc.).' },
          { dt: 'Periodo', dd: 'Intervalo de tiempo entre una observación y la siguiente (ej. un año).' }
        ]
      }
    ]
  },

  transporte: {
    title: 'Modelos de Transporte',
    intro: 'Siglas del modelo de transporte y métodos de solución. Sin cifras de ningún caso concreto.',
    modalIntro: 'Glosario para formulación, tablas de oferta/demanda y métodos Vogel y asignación.',
    preview: [
      { html: '\\(X_{ij}\\)', label: 'cantidad enviada' },
      { html: '\\(a_i\\), \\(b_j\\)', label: 'oferta y demanda' },
      { html: 'VAM', label: 'aproximación Vogel' }
    ],
    sections: [
      {
        title: 'Formulación',
        terms: [
          { dt: '\\(X_{ij}\\)', dd: 'Cantidad enviada desde el origen \\(i\\) hacia el destino \\(j\\).' },
          { dt: '\\(c_{ij}\\)', dd: 'Costo o ganancia unitaria de enviar una unidad de \\(i\\) a \\(j\\).' },
          { dt: '\\(a_i\\)', dd: 'Oferta disponible en el origen \\(i\\) (capacidad de salida).' },
          { dt: '\\(b_j\\)', dd: 'Demanda requerida en el destino \\(j\\).' },
          { dt: '\\(Z\\)', dd: 'Valor de la función objetivo (costo total o ganancia total).' },
          { dt: 'Max / Min', dd: 'Maximizar ganancia o minimizar costo, según el enunciado.' }
        ]
      },
      {
        title: 'Restricciones y balance',
        terms: [
          { dt: 'Origen', dd: 'Punto de salida del producto (bodega, planta, puerto).' },
          { dt: 'Destino', dd: 'Punto de llegada (centro de distribución, cliente, región).' },
          { dt: 'Modelo balanceado', dd: 'La oferta total iguala la demanda total: \\(\\sum a_i = \\sum b_j\\).' },
          { dt: 'Celda \\((i,j)\\)', dd: 'Intersección origen \\(i\\) y destino \\(j\\) en la tabla de transporte.' }
        ]
      },
      {
        title: 'Métodos',
        terms: [
          { dt: 'VAM (Vogel)', dd: 'Método de aproximación de Vogel: obtiene solución inicial usando penalizaciones por fila/columna.' },
          { dt: 'Salto de piedra', dd: 'Prueba de optimalidad: evalúa si alguna celda vacía mejoraría \\(Z\\) (índices de mejora).' },
          { dt: 'Asignación', dd: 'Caso especial: una unidad de recurso por fila y una tarea por columna (0 o 1).' },
          { dt: '\\(Y_{ij}\\)', dd: 'Variable binaria de asignación: 1 si se asigna fila \\(i\\) a columna \\(j\\); 0 si no.' },
          { dt: 'RHS', dd: 'Right-Hand Side: lado derecho de una restricción (límite numérico).' }
        ]
      }
    ]
  },

  'prog-no-lineal': {
    title: 'Programación no lineal',
    intro: 'Símbolos de optimización cuadrática con dos variables. Teoría general, sin números del ejercicio.',
    modalIntro: 'Glosario para funciones objetivo cuadráticas, restricciones y derivadas parciales.',
    preview: [
      { html: '\\(Z\\)', label: 'función objetivo' },
      { html: '\\(\\partial\\)', label: 'derivada parcial' },
      { html: 'RHS', label: 'límite de restricción' }
    ],
    sections: [
      {
        title: 'Función objetivo',
        terms: [
          { dt: '\\(Z\\)', dd: 'Función objetivo a maximizar o minimizar (beneficio, costo, utilidad).' },
          { dt: '\\(c_x, c_y\\)', dd: 'Coeficientes lineales de las variables \\(x\\) e \\(y\\).' },
          { dt: '\\(c_{x2}, c_{y2}\\)', dd: 'Coeficientes cuadráticos (términos \\(x^2\\), \\(y^2\\)). Negativos en maximización con rendimientos decrecientes.' },
          { dt: '\\(x, y\\)', dd: 'Variables de decisión (cantidades a producir, invertir, etc.).' }
        ]
      },
      {
        title: 'Restricciones',
        terms: [
          { dt: '\\(a_i, b_i\\)', dd: 'Coeficientes de \\(x\\) e \\(y\\) en la restricción \\(i\\).' },
          { dt: 'RHS\\(_i\\)', dd: 'Límite disponible del recurso \\(i\\) (lado derecho de la desigualdad).' },
          { dt: '\\(\\leq\\)', dd: 'Indica que el uso del recurso no puede superar el límite.' },
          { dt: '\\(x, y \\geq 0\\)', dd: 'No negatividad: no se pueden tomar valores negativos.' }
        ]
      },
      {
        title: 'Cálculo y solución',
        terms: [
          { dt: '\\(\\partial\\)', dd: 'Derivada parcial: cambio de \\(Z\\) al variar solo una variable.' },
          { dt: '\\(\\frac{\\partial Z}{\\partial x} = 0\\)', dd: 'Condición de óptimo interior respecto a \\(x\\) (pendiente nula).' },
          { dt: 'Óptimo interior', dd: 'Punto crítico dentro de la región factible, no en el borde.' },
          { dt: '\\(Z^*\\)', dd: 'Valor óptimo de la función objetivo en la solución.' }
        ]
      }
    ]
  },

  'prog-metas': {
    title: 'Programación por metas',
    intro: 'Variables de desviación, prioridades y metas. Sin cifras del ejercicio de la panadería.',
    modalIntro: 'Glosario para modelos con metas ordenadas y minimización lexicográfica.',
    preview: [
      { html: '\\(d^-, d^+\\)', label: 'desviaciones' },
      { html: '\\(P_1, P_2\\)', label: 'prioridades' },
      { html: '\\(G_i\\)', label: 'meta \\(i\\)' }
    ],
    sections: [
      {
        title: 'Metas y desviaciones',
        terms: [
          { dt: '\\(G_i\\)', dd: 'Valor meta para el objetivo \\(i\\) (ganancia deseada, horas planeadas, etc.).' },
          { dt: '\\(d_i^-\\)', dd: 'Desviación por <strong>déficit</strong>: cuánto falta para alcanzar la meta.' },
          { dt: '\\(d_i^+\\)', dd: 'Desviación por <strong>exceso</strong>: cuánto se sobrepasa la meta.' },
          { dt: 'Ecuación de meta', dd: '\\(c_{ix}x + c_{iy}y + d_i^- - d_i^+ = G_i\\): balance entre logro real y meta.' }
        ]
      },
      {
        title: 'Prioridades',
        terms: [
          { dt: '\\(P_1, P_2, P_3\\)', dd: 'Prioridades lexicográficas: \\(P_1\\) es la más importante, luego \\(P_2\\), etc.' },
          { dt: 'Lexicográfico', dd: 'Se optimiza primero la meta de mayor prioridad; las siguientes solo si no empeoran las anteriores.' },
          { dt: 'Min \\(Z\\)', dd: 'Se minimiza una combinación ponderada de desviaciones indeseables.' }
        ]
      },
      {
        title: 'Variables',
        terms: [
          { dt: '\\(x, y\\)', dd: 'Variables de decisión (lotes, productos, actividades).' },
          { dt: '\\(c_{ix}, c_{iy}\\)', dd: 'Coeficientes de \\(x\\) e \\(y\\) en la meta \\(i\\).' }
        ]
      }
    ]
  },

  'prog-entera': {
    title: 'Programación entera pura',
    intro: 'Símbolos de modelos con variables enteras no negativas.',
    modalIntro: 'Glosario para formulación lineal entera y evaluación de soluciones.',
    preview: [
      { html: '\\(x_1, x_2\\)', label: 'variables enteras' },
      { html: '\\(Z\\)', label: 'beneficio' },
      { html: 'Vértice', label: 'esquina factible' }
    ],
    sections: [
      {
        title: 'Formulación',
        terms: [
          { dt: '\\(Z\\)', dd: 'Función objetivo lineal, normalmente a maximizar.' },
          { dt: '\\(c_1, c_2\\)', dd: 'Ganancia o utilidad por unidad de \\(x_1\\) y \\(x_2\\).' },
          { dt: '\\(x_1, x_2\\)', dd: 'Variables de decisión que deben ser <strong>enteras</strong> (unidades indivisibles).' },
          { dt: '\\(\\in \\mathbb{Z}_{\\geq 0}\\)', dd: 'Enteros mayores o iguales a cero.' }
        ]
      },
      {
        title: 'Restricciones y región',
        terms: [
          { dt: '\\(a_i, b_i\\)', dd: 'Coeficientes de recursos en la restricción \\(i\\).' },
          { dt: 'RHS', dd: 'Disponibilidad máxima del recurso (lado derecho).' },
          { dt: 'Región factible', dd: 'Conjunto de puntos que cumplen todas las restricciones.' },
          { dt: 'Vértice', dd: 'Esquina de la región factible donde se cruzan dos restricciones activas.' }
        ]
      },
      {
        title: 'Solución',
        terms: [
          { dt: 'LP relajado', dd: 'Problema igual pero permitiendo \\(x\\) continuas; sirve como referencia.' },
          { dt: 'Solución entera óptima', dd: 'Par \\((x_1, x_2)\\) entero factible con mayor \\(Z\\).' },
          { dt: '\\(Z^*\\)', dd: 'Valor óptimo de la función objetivo.' }
        ]
      }
    ]
  },

  'prog-general': {
    title: 'Programación Matemática',
    intro: 'Términos comunes a los tres tipos de programación del curso (no lineal, metas, entera).',
    modalIntro: 'Glosario general antes de entrar a un sub-tema específico.',
    preview: [
      { html: '\\(Z\\)', label: 'objetivo' },
      { html: 'Factible', label: 'cumple restricciones' },
      { html: 'Óptimo', label: 'mejor solución' }
    ],
    sections: [
      {
        title: 'Elementos de un modelo',
        terms: [
          { dt: 'Variable de decisión', dd: 'Lo que el modelador puede elegir (cantidades, asignaciones, lotes).' },
          { dt: '\\(Z\\)', dd: 'Función objetivo: lo que se maximiza o minimiza.' },
          { dt: 'Restricción', dd: 'Límite impuesto por recursos, capacidad, demanda o política.' },
          { dt: 'Región factible', dd: 'Conjunto de decisiones que respetan todas las restricciones.' }
        ]
      },
      {
        title: 'Tipos en este curso',
        terms: [
          { dt: 'No lineal', dd: 'La función objetivo o alguna restricción no es lineal (ej. términos cuadráticos).' },
          { dt: 'Por metas', dd: 'Se persiguen varias metas con prioridades, minimizando desviaciones.' },
          { dt: 'Entera pura', dd: 'Variables deben ser números enteros porque las unidades no se fraccionan.' }
        ]
      },
      {
        title: 'Resultados',
        terms: [
          { dt: 'Solución óptima', dd: 'Mejor conjunto de variables factible según el criterio de \\(Z\\).' },
          { dt: '\\(Z^*\\)', dd: 'Valor de la función objetivo en el óptimo.' },
          { dt: 'Restricción activa', dd: 'Se cumple con igualdad en el óptimo (el recurso se agota).' },
          { dt: 'Holgura', dd: 'Capacidad sobrante en una restricción no activa.' }
        ]
      }
    ]
  },

  spc: {
    title: 'Control Estadístico de Procesos',
    intro: 'Símbolos y siglas usados en los gráficos \\(\\bar{X}\\) y \\(R\\). Sin datos de ningún ejercicio concreto.',
    modalIntro: 'Referencia de símbolos y abreviaciones del control estadístico de procesos.',
    preview: [
      { html: '\\(\\bar{X}\\)', label: 'promedio de subgrupo' },
      { html: '\\(\\bar{\\bar{X}}\\)', label: 'gran media' },
      { html: 'LCS / LCI', label: 'límites de control' }
    ],
    sections: [
      {
        title: 'Variables y estadísticos',
        terms: [
          { dt: '\\(X\\)', dd: 'Medición individual de una pieza o unidad.' },
          { dt: '\\(\\bar{X}\\)', dd: 'Promedio de las \\(n\\) mediciones de una muestra.' },
          { dt: '\\(\\bar{\\bar{X}}\\)', dd: 'Gran media: promedio de todos los \\(\\bar{X}_i\\). Línea central del gráfico \\(\\bar{X}\\).' },
          { dt: '\\(R\\)', dd: 'Rango de una muestra: máximo − mínimo del subgrupo.' },
          { dt: '\\(\\bar{R}\\)', dd: 'Promedio de todos los rangos. Línea central del gráfico \\(R\\).' },
          { dt: '\\(n\\)', dd: 'Tamaño de cada subgrupo (piezas por muestra).' },
          { dt: '\\(m\\)', dd: 'Número total de muestras registradas.' }
        ]
      },
      {
        title: 'Límites del gráfico',
        terms: [
          { dt: 'LC', dd: 'Línea central del gráfico.' },
          { dt: 'LCS', dd: 'Límite de control superior.' },
          { dt: 'LCI', dd: 'Límite de control inferior.' },
          { dt: '\\(A_2, D_3, D_4\\)', dd: 'Constantes del tablero según \\(n\\); no se calculan a mano.' }
        ]
      },
      {
        title: 'Conceptos',
        terms: [
          { dt: 'CEP', dd: 'Control estadístico de procesos.' },
          { dt: 'Causa común', dd: 'Variación normal inherente al proceso.' },
          { dt: 'Causa especial', dd: 'Evento assignable que saca un punto fuera de los límites.' },
          { dt: 'Proceso bajo control', dd: 'Ningún punto fuera de LCS o LCI en los gráficos revisados.' }
        ]
      }
    ]
  },

  'modelos-redes': {
    title: 'Modelos de Redes',
    intro: 'Nodos, arcos, ruta más corta y árbol de expansión mínima.',
    modalIntro: 'Glosario para grafos, Dijkstra y Kruskal en problemas logísticos.',
    preview: [
      { html: 'MST', label: 'árbol mínimo' },
      { html: 'Dijkstra', label: 'ruta más corta' },
      { html: 'Arco', label: 'conexión con peso' }
    ],
    sections: [
      {
        title: 'Elementos del grafo',
        terms: [
          { dt: 'Nodo / vértice', dd: 'Punto de la red (puerto, bodega, ciudad, etc.).' },
          { dt: 'Arco / arista', dd: 'Conexión entre dos nodos con un peso (distancia, costo, tiempo).' },
          { dt: 'Grafo', dd: 'Conjunto de nodos y arcos que modelan la red.' },
          { dt: 'Peso', dd: 'Valor numérico del arco; en el ejercicio, distancia en km.' },
          { dt: 'Camino / ruta', dd: 'Secuencia de nodos conectados por arcos consecutivos.' }
        ]
      },
      {
        title: 'Ruta más corta',
        terms: [
          { dt: 'Dijkstra', dd: 'Algoritmo que encuentra la distancia mínima desde un origen a un destino (pesos ≥ 0).' },
          { dt: 'Origen / destino', dd: 'Par de nodos entre los cuales se busca el camino óptimo.' },
          { dt: 'Relajación', dd: 'Actualizar la distancia a un vecino si \(d[u] + w &lt; d[v]\).' },
          { dt: 'Distancia acumulada', dd: 'Suma de pesos desde el origen hasta el nodo actual.' }
        ]
      },
      {
        title: 'Árbol de expansión mínima',
        terms: [
          { dt: 'MST (Minimum Spanning Tree)', dd: 'Subconjunto de arcos que conecta todos los nodos con peso total mínimo y sin ciclos.' },
          { dt: 'Kruskal', dd: 'Ordena arcos por peso e incluye cada uno si no forma ciclo (unión–encuentro).' },
          { dt: 'Ciclo', dd: 'Camino cerrado; en un árbol no debe existir.' },
          { dt: '\\(n-1\\) arcos', dd: 'Un árbol con \\(n\\) nodos siempre tiene exactamente \\(n-1\\) arcos.' }
        ]
      }
    ]
  },

  'monte-carlo': {
    title: 'Simulación Monte Carlo',
    intro: 'Símbolos de distribución empírica, números aleatorios y consolidación de corridas.',
    modalIntro: 'Glosario para modelar incertidumbre con datos históricos y RN del 1 al 100.',
    preview: [
      { html: '\\(P(x)\\)', label: 'probabilidad empírica' },
      { html: 'RN', label: 'número aleatorio' },
      { html: '\\(E(X)\\)', label: 'valor esperado' }
    ],
    sections: [
      {
        title: 'Distribución empírica',
        terms: [
          { dt: '\\(x\\)', dd: 'Resultado posible del fenómeno (tiempo, demanda, días, etc.).' },
          { dt: 'Frecuencia histórica', dd: 'Cuántas veces apareció cada \\(x\\) en el registro pasado.' },
          { dt: '\\(P(x)\\)', dd: 'Probabilidad empírica: frecuencia del valor entre el total de observaciones.' },
          { dt: 'Probabilidad acumulada', dd: 'Suma creciente de \\(P(x)\\) hasta llegar a 1.' },
          { dt: 'Rango RN', dd: 'Intervalo del 1 al 100 asignado a cada \\(x\\) según su \\(P(x)\\).' }
        ]
      },
      {
        title: 'Simulación',
        terms: [
          { dt: 'Monte Carlo', dd: 'Método que usa números aleatorios para aproximar resultados de un sistema complejo.' },
          { dt: 'RN (número aleatorio)', dd: 'Entero entre 1 y 100 que determina qué \\(x\\) ocurre en una corrida.' },
          { dt: 'Iteración / corrida', dd: 'Una réplica del experimento: un RN → un valor simulado.' },
          { dt: 'Distribución empírica', dd: 'Modelo de probabilidad construido solo con frecuencias observadas.' },
          { dt: 'Variable aleatoria', dd: 'Cantidad incierta modelada con una distribución de probabilidad.' }
        ]
      },
      {
        title: 'Resultados',
        terms: [
          { dt: '\\(E(X)\\)', dd: 'Valor esperado teórico: \\(\\sum x \\cdot P(x)\\).' },
          { dt: '\\(\\bar{X}_{sim}\\)', dd: 'Promedio de los resultados simulados en \\(N\\) corridas.' },
          { dt: 'Consolidación', dd: 'Suma total y promedio de la corrida; contraste con \\(E(X)\\).' },
          { dt: 'Estimador', dd: 'Estadístico calculado con las corridas (promedio, percentil, etc.).' },
          { dt: 'Convergencia', dd: 'A más corridas, \\(\\bar{X}_{sim}\\) suele acercarse a \\(E(X)\\) (ley de grandes números).' }
        ]
      }
    ]
  }
};
